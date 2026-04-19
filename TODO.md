# Task: Sistema de detecção suspeita automática
✅ Criados utils/suspicionManager.js, utils/embeds.js
✅ Atualizado src/events/guildMemberAdd.js com lógica completa

**Como usar:**
1. Configure em /painel ou manual data/settings.json[GUILD_ID]: 
   - staffRoleId: ID do cargo staff
   - alertCategoryId: ID da categoria para canais suspeitos
2. Adicione nomes de servidores suspeitos em suspicionManager.js SUSPECT_SERVERS
3. Teste fazendo bot entrar em servidor suspeito várias vezes

**Pendentes:**
- Comando admin para configurar staffRoleId/alertCategoryId
- Inicializar data/suspects.json (automático)
