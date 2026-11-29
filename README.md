<div align="center">

<img src="public/svg/bneshop_logo.svg" alt="BnEshop" width="300">

# BnEshop · Frontend

**A vitrine Angular 19 de um e-commerce em microsserviços .NET, servida pela AWS**

[![Demo ao vivo](https://img.shields.io/badge/Demo_ao_vivo-bneshop.rascunhando.dev-FF9900?style=for-the-badge&logo=googlechrome&logoColor=white)](https://bneshop.rascunhando.dev)
[![Backend](https://img.shields.io/badge/Backend-.NET_8_%C2%B7_microsservi%C3%A7os-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://github.com/mayconbaptista/BomNegocio_v2)
[![Infra](https://img.shields.io/badge/Infra-AWS_%2B_Terraform-844FBA?style=for-the-badge&logo=terraform&logoColor=white)](https://github.com/mayconbaptista/BomNegocio_v2/blob/master/infra/README.md)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Maycon-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/maycon-douglas-santos-0a55b018b/)

[![Deploy staging](https://github.com/mayconbaptista/bnEshop-ecommerce/actions/workflows/deploy-staging.yml/badge.svg?branch=main)](https://github.com/mayconbaptista/bnEshop-ecommerce/actions/workflows/deploy-staging.yml)
![Angular](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Flowbite](https://img.shields.io/badge/Flowbite-3-1C64F2)
![RxJS](https://img.shields.io/badge/RxJS-7-B7178C?logo=reactivex&logoColor=white)

</div>

> [!NOTE]
> **O backend da demo fica ligado em dias úteis, das 8h às 20h (horário de Brasília).** Fora desse horário a SPA continua no ar e mostra um aviso no lugar dos dados. É uma escolha de custo, explicada no [README do backend](https://github.com/mayconbaptista/BomNegocio_v2#finops).

<!-- Coloque aqui um print ou GIF da loja depois do ensaio (ex.: docs/home.png):
<p align="center"><img src="docs/home.png" alt="Home do BnEshop" width="85%"></p>
-->

---

## ✨ Funcionalidades

| Funcionalidade | Status |
|---|---|
| 🛍️ Vitrine e página de produto | ✅ Integrado ao **Catalog** (imagens servidas do S3 via CloudFront) |
| 🔑 Cadastro e login com JWT | ✅ Integrado ao **Auth** |
| 🛒 Carrinho: adicionar, alterar quantidade, remover | ✅ Integrado ao **Cart** (o JWT identifica o usuário) |
| 📡 Aviso de backend offline | ✅ Um interceptor detecta a origem indisponível e mostra a faixa com o horário |
| 💳 Checkout: endereços, entrega e pagamento | 🚧 Em construção, em rota protegida por `authGuard`. O formulário ainda não segue o contrato da API e usa dados simulados; a integração com o **Order** (Pix) vem na sequência |
| 🖼️ Upload de imagens de produto (admin) | 🔜 Próxima versão |

---

## 🏗️ Arquitetura

### Como a SPA conversa com o backend

Em produção, **SPA, API e imagens estão no mesmo domínio**, atrás de um único CloudFront. Por isso as URLs do bundle são **relativas**: não há CORS, não há preflight `OPTIONS` e nenhum domínio fica fixo no código.

```mermaid
flowchart TB
    subgraph SPA["🅰️ SPA Angular 19 (navegador)"]
        F["Features<br/>home · product · cart · auth · checkout"] --> S["Core services<br/>ApiService · ProductApi · CartApi · LoginApi"]
        S --> AV["API availability interceptor"]
        AV --> AI["Auth interceptor<br/>Bearer JWT"]
        AV -.->|"0 · 502-504 · 520-524 · 530"| BAN["🔔 Faixa de aviso"]
    end

    AI -->|"/api/*"| CF["⚡ CloudFront"]
    CF -->|"/api/*"| GW["🚪 Gateway Ocelot<br/>microsserviços .NET"]
    CF -->|"/media/*"| S3[("🪣 S3 · catálogo")]
    CF -->|"/"| SPAB[("🪣 S3 · esta SPA")]

    classDef aws fill:#FF9900,stroke:#232F3E,color:#111
    classDef ng fill:#DD0031,stroke:#7a001b,color:#fff
    classDef dotnet fill:#512BD4,stroke:#2b1773,color:#fff
    class CF,S3,SPAB aws
    class F,S,AI,AV ng
    class GW dotnet
```

```ts
// src/environments/environment.staging.ts
export const environment = {
  production: true,
  apiUrl: '',                 // relativo: /api/* na mesma origem
  AwsS3ServiceUrl: '/media/', // o Catalog guarda só a chave do objeto
};
```

> [!TIP]
> **Por que tratar 530?** Fora do horário, o túnel entre a Cloudflare e a EC2 fica sem conexão, e a resposta é **530**. O interceptor separa "API fora do ar" (0, 502–504, 520–524, 530) de "API respondeu com erro" (4xx/500). Assim, só o primeiro caso mostra a faixa, e um erro de validação nunca vira "servidor desligado".

### Estrutura (feature-based)

```text
src/app/
├── core/
│   ├── guards/          # authGuard: protege as rotas autenticadas
│   ├── interceptors/    # JWT no header + detecção de backend offline
│   ├── models/          # contratos com a API (DTOs, ProblemDetails)
│   └── services/        # ApiService base + um serviço por domínio
├── features/            # uma pasta por funcionalidade, cada uma com a sua rota
│   ├── home/            # vitrine
│   ├── product/         # detalhe do produto
│   ├── cart/            # carrinho
│   ├── auth/            # login e cadastro
│   └── checkout/        # endereços, entrega e pagamento
└── shared/components/   # navbar, footer, notificações, faixa de API offline
```

- **Standalone components**, com rotas declaradas em `app.routes.ts`.
- **`core/`** reúne o que é singleton e transversal. **`features/`** isola cada funcionalidade. **`shared/`** guarda só componentes de apresentação reutilizáveis.
- Os erros da API chegam como **`ProblemDetails`** (RFC 7807) e são exibidos por um serviço de notificação (`ngx-toastr`).

---

## 🚀 Deploy

Cada push na `main` publica a SPA no S3 e o CloudFront passa a servir a nova versão.

```mermaid
flowchart TB
    P["📤 push na main"] --> B["🏗️ ng build --configuration staging"]
    B --> A["① assets .js/.css com hash<br/>max-age 1 ano, immutable"]
    A --> O["② demais arquivos<br/>max-age 1 h"]
    O --> I["③ index.html por último<br/>no-cache"]
    I --> INV["⚡ invalida só / e /index.html"]

    classDef aws fill:#FF9900,stroke:#232F3E,color:#111
    class A,O,I,INV aws
```

- **A ordem importa.** O `index.html` é o "ponteiro" para a versão nova e sobe **por último**. Se subisse antes, poderia referenciar chunks que ainda não existem no bucket.
- **Sem `--delete`.** Quem está com a versão antiga aberta continua carregando os *lazy chunks* antigos sem 404.
- **Invalidação mínima.** Os assets com hash nunca precisam ser invalidados, e as 1.000 invalidações/mês gratuitas sobram.

Workflow: [`.github/workflows/deploy-staging.yml`](.github/workflows/deploy-staging.yml)

---

## 💻 Rodando localmente

**Pré-requisitos:** Node.js 22, npm e o backend rodando via Docker Compose ([instruções](https://github.com/mayconbaptista/BomNegocio_v2#rodar-local)).

```bash
git clone https://github.com/mayconbaptista/bnEshop-ecommerce.git
cd bnEshop-ecommerce
npm ci
npm start          # http://localhost:4200
```

Em desenvolvimento, a SPA usa o gateway em `http://localhost:8080` e as imagens do LocalStack em `http://localhost:4566/catalog/` (`src/environments/environment.ts`).

| Script | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento com hot reload |
| `npm run build` | Build de produção em `dist/` |
| `npx ng build --configuration staging` | Build usado no deploy (URLs relativas) |
| `npm test` | Testes unitários (Karma + Jasmine) |
| `npm run watch` | Build incremental em modo de desenvolvimento |

---

## 🛠️ Stack

| Camada | Tecnologias |
|---|---|
| **Framework** | Angular 19 (standalone components, Router, HttpClient com interceptors funcionais) |
| **UI** | Tailwind CSS 4, Flowbite, Angular Material e CDK |
| **Reatividade** | RxJS 7 |
| **Feedback** | ngx-toastr |
| **Testes** | Jasmine + Karma |
| **Hospedagem** | Amazon S3 + CloudFront (OAC), domínio na Cloudflare (só DNS) |
| **CI/CD** | GitHub Actions |

---

## 🧭 Roadmap

- [ ] Concluir o checkout: alinhar o formulário ao contrato da API e integrar ao **Order** (cobrança Pix com QR Code)
- [ ] **Upload de imagens** de produto, restrito a administradores
- [ ] Lazy loading das rotas (o bundle inicial está acima do budget de 1 MB)
- [ ] JWT em cookie `HttpOnly` no lugar do `localStorage` (a mesma origem já permite)
- [ ] `ng test` no CI com Chrome headless
- [ ] Modo demonstração fora do horário (catálogo com dados mock)

---

<div align="center">

**Feito por Maycon** · Desenvolvedor Full Stack .NET e Angular · Backend em [BomNegocio_v2](https://github.com/mayconbaptista/BomNegocio_v2)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Vamos_conversar-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/maycon-douglas-santos-0a55b018b/)
[![GitHub](https://img.shields.io/badge/GitHub-mayconbaptista-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mayconbaptista)

Se este projeto foi útil ou interessante, deixe uma ⭐

</div>
