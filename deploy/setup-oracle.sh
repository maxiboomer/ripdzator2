#!/usr/bin/env bash
# setup-oracle.sh — One-shot server setup for RIPD on Oracle Cloud Free Tier (Ubuntu 22.04/24.04 ARM)
# Usage: sudo bash setup-oracle.sh <domain_or_ip>
# Example: sudo bash setup-oracle.sh app.example.com

set -euo pipefail

DOMAIN="${1:-}"

if [[ -z "$DOMAIN" ]]; then
  echo "Usage: sudo bash setup-oracle.sh <domain_or_ip>"
  exit 1
fi

echo "==> [1/9] Updating system packages..."
apt-get update -y
apt-get upgrade -y

echo "==> [2/9] Installing Node.js 20 LTS via NodeSource..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

echo "==> [3/9] Installing PostgreSQL 16..."
apt-get install -y postgresql-16

echo "==> [4/9] Installing Nginx, Certbot..."
apt-get install -y nginx certbot python3-certbot-nginx

echo "==> [5/9] Installing PM2 globally..."
npm install -g pm2

echo "==> [6/9] Creating Linux user 'ripd'..."
if id ripd &>/dev/null; then
  echo "    User 'ripd' already exists, skipping."
else
  useradd --system --create-home --home-dir /home/ripd --shell /bin/bash ripd
  echo "    User 'ripd' created."
fi

mkdir -p /home/ripd/app/ripd/dist
mkdir -p /home/ripd/app/server
chown -R ripd:ripd /home/ripd/app

echo "==> [7/9] Creating PostgreSQL user and database 'ripd'..."
systemctl enable postgresql
systemctl start postgresql

# Create role and database if they don't already exist
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='ripd'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE USER ripd WITH PASSWORD 'changeme_strong_password';"

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='ripd'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE ripd OWNER ripd;"

echo "    PostgreSQL user and database 'ripd' ready."

echo "==> [8/9] Configuring Nginx for domain: $DOMAIN..."
cat > /etc/nginx/sites-available/ripd <<NGINX_CONF
server {
    listen 80;
    server_name ${DOMAIN};

    # Frontend static files
    root /home/ripd/app/ripd/dist;
    index index.html;

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # API proxy to Express
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX_CONF

ln -sf /etc/nginx/sites-available/ripd /etc/nginx/sites-enabled/ripd
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx
systemctl reload nginx

echo "==> [9/9] Setup complete!"
echo ""
echo "========================================================"
echo "  RIPD server setup finished successfully."
echo "========================================================"
echo ""
echo "Next steps:"
echo ""
echo "  1. Create /home/ripd/app/server/.env with your environment variables:"
echo "       DATABASE_URL=postgresql://ripd:SENHA_FORTE@localhost:5432/ripd"
echo "       PORT=3001"
echo "       CORS_ORIGIN=https://${DOMAIN}"
echo "       NODE_ENV=production"
echo ""
echo "     Generate a strong password:  openssl rand -base64 20"
echo "     Then update the PostgreSQL password:"
echo "       sudo -u postgres psql -c \"ALTER USER ripd PASSWORD 'SENHA_FORTE';\""
echo ""
echo "  2. Run your first deploy from your local machine:"
echo "       ./deploy/deploy.sh ${DOMAIN}"
echo ""
echo "  3. (Optional) Enable free HTTPS with Let's Encrypt:"
echo "       sudo certbot --nginx -d ${DOMAIN}"
echo ""
echo "  App will be at: http://${DOMAIN}"
echo "========================================================"
