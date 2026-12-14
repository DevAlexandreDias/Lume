# LUMÉ Hair Studio

Demonstração de salão da KODEX em português brasileiro. Requer Node 22.14+ e npm. Use `npm ci`, `npm run dev`, `npm test` e `npm run build`. O build estático sai em `dist/`. Para atualizar o GitHub Pages, sincronize apenas o conteúdo de dist com a pasta lume do repositório. Preserve a página inicial da academia.

O atalho “Painel do salão” fica no rodapé e no menu mobile. A administração usa /admin no site principal e #/admin em GitHub Pages. Para demonstrar, faça uma reserva com os dados fictícios e abra o painel na mesma origem e navegador. Em Configurações, personalize a marca e restaure o conjunto inicial. Para serviços novos, vincule pelo menos uma profissional pelo cadastro correspondente.

Os dados são simulados e persistidos no localStorage de cada origem. Sem login, servidor ou cobrança. Os links do WhatsApp abrem uma conversa real com o salão. A mensagem é enviada somente se a pessoa decidir enviá-la no WhatsApp. A simulação não garante uma vaga real. Não use dados reais. O sistema de pontos conta visitas concluídas. No cronograma de três sessões, o valor é do pacote e a reserva é da primeira sessão. A prévia de cabelo aplica filtros sobre imagens ilustrativas.

## Organização

- src/model.ts contém agenda, disponibilidade, restrições, tipos e dados iniciais. Horário de Fortaleza. As reservas guardam uma cópia dos valores e tempos contratados.
- src/store.tsx centraliza a persistência e a sincronização entre abas. Uma implantação comercial precisaria de autenticação, armazenamento seguro, backend e garantia transacional contra conflitos.
- src/Home.tsx, src/Tools.tsx, src/Visits.tsx e src/Admin.tsx implementam vitrine, acessórios em WebGL, fluxo de reservas e administração.
- public/img reúne as imagens ilustrativas criadas para esta demonstração. O retrato é renderizado. Os acessórios da seção O Studio são tridimensionais e possuem uma alternativa estática.
