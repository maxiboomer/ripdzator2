# Deploy RIPD — Oracle Cloud Free Tier

Guia passo a passo para hospedar o RIPD gratuitamente no Oracle Cloud usando uma VM ARM (Ampere A1).

---

## Pré-requisitos

- Conta Oracle Cloud (Free Tier): [oracle.com/cloud/free](https://oracle.com/cloud/free)
- Domínio apontando para o IP do servidor (ou use o IP diretamente)
- Chave SSH local em `~/.ssh/id_rsa.pub`

---

## 1. Criar a VM no Oracle Cloud

1. Acesse o Console Oracle Cloud e vá em **Compute > Instances > Create Instance**
2. Clique em **Change Shape** e selecione:
   - Shape: **VM.Standard.A1.Flex** (Ampere ARM — sempre gratuito)
   - OCPUs: **4**, RAM: **24 GB** (tudo incluso no Free Tier)
3. Imagem do SO: **Ubuntu 22.04** ou **Ubuntu 24.04**
4. Storage: **200 GB** (incluso no Free Tier)
5. Em **Add SSH keys**, cole o conteúdo de `~/.ssh/id_rsa.pub`
6. Clique em **Create** e aguarde a instância ficar `Running`
7. Anote o **Public IP** da instância

---

## 2. Liberar as portas no Oracle Cloud

O Oracle Cloud tem **dois firewalls independentes** — ambos precisam ser configurados.

### A) Security List (VCN — firewall de rede)

1. Na página da instância, clique em **Subnet** (na seção Primary VNIC)
2. Clique em **Security Lists** > selecione a lista padrão
3. Em **Ingress Rules**, adicione:

   | Protocolo | Porta | Origem       |
   |-----------|-------|--------------|
   | TCP       | 80    | 0.0.0.0/0    |
   | TCP       | 443   | 0.0.0.0/0    |

   (A porta 22/SSH já deve estar aberta por padrão)

### B) iptables na própria VM

Conecte via SSH e execute:

```bash
sudo apt-get install -y iptables-persistent
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

> Sem essa etapa, o Oracle Cloud bloqueia o tráfego mesmo com a Security List aberta.

---

## 3. Configurar o servidor

```bash
# Copie o script de setup para o servidor
scp deploy/setup-oracle.sh ubuntu@IP_DO_SERVIDOR:~

# Conecte via SSH
ssh ubuntu@IP_DO_SERVIDOR

# Execute o setup (substitua pelo seu domínio ou IP)
sudo bash setup-oracle.sh seu.dominio.com
```

O script instala automaticamente: Node.js 20, PostgreSQL 16, Nginx, Certbot e PM2.

---

## 4. Configurar variáveis de ambiente no servidor

```bash
ssh ubuntu@IP_DO_SERVIDOR
sudo nano /home/ripd/app/server/.env
```

Conteúdo do arquivo `.env`:

```
DATABASE_URL=postgresql://ripd:SENHA_FORTE@localhost:5432/ripd
PORT=3001
CORS_ORIGIN=https://seu.dominio.com
NODE_ENV=production
```

Gere uma senha forte:

```bash
openssl rand -base64 20
```

Atualize também a senha do usuário PostgreSQL:

```bash
sudo -u postgres psql -c "ALTER USER ripd PASSWORD 'SENHA_FORTE';"
```

Use a mesma senha no `DATABASE_URL` e no comando acima.

---

## 5. Primeiro deploy

Na sua máquina local, a partir da raiz do repositório:

```bash
chmod +x deploy/deploy.sh
./deploy/deploy.sh IP_DO_SERVIDOR
```

O script irá:
1. Fazer o build do frontend (`ripd/dist/`)
2. Enviar os arquivos para o servidor via rsync
3. Instalar dependências do servidor e reiniciar a API com PM2

---

## 6. SSL gratuito com Let's Encrypt

> Necessário ter um domínio apontando para o IP do servidor.

```bash
ssh ubuntu@IP_DO_SERVIDOR
sudo certbot --nginx -d seu.dominio.com
```

O Certbot configura o Nginx automaticamente. Quando perguntado, selecione **redirect HTTP to HTTPS**.

O certificado renova automaticamente via cron.

> Se estiver usando apenas o IP (sem domínio), pule este passo — HTTPS sem domínio não é suportado pelo Let's Encrypt.

---

## Verificar se está rodando

```bash
ssh ubuntu@IP_DO_SERVIDOR
pm2 status
pm2 logs ripd-api
```

A aplicação estará disponível em: `https://seu.dominio.com`

---

## Atualizações futuras

Para atualizar a aplicação após mudanças no código, basta executar:

```bash
./deploy/deploy.sh IP_DO_SERVIDOR
```

O deploy rebuild o frontend, sincroniza os arquivos e reinicia a API automaticamente.
