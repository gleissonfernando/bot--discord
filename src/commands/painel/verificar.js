const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('painelverificacao')
        .setDescription('Envia o painel de verificação.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor('#2b2d31')
            .setTitle('🛡️ Central de Verificação - Magnatas.gg')
            .setDescription(
`Conecte a sua conta do Discord para sincronizarmos os seus dados do servidor base e garantirmos o seu acesso aqui na base do clã.

━━━━━━━━━━━━━━━━━━



━━━━━━━━━━━━━━━━━━

📖 **Passo a Passo**

**1.** Clique no botão de conectar logo abaixo.  
**2.** O site do Discord vai pedir para autorizar o login.  
**3.** Aguarde o retorno para o site, seu nome e foto aparecerão confirmando a validação.  
**4.** Retorne para cá e veja seu novo nome limpo!  

━━━━━━━━━━━━━━━━━━

⚠️ *Nota: Nenhum dado sensível como e-mails, senhas ou conversas são acessados pelo bot.*`
            )
            .setImage('https://i.imgur.com/your-image.png') // opcional (coloque sua imagem)
            .setFooter({ text: 'Magnatas.gg • Sistema de Verificação' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel('Conectar com Discord')
                .setStyle(ButtonStyle.Link)
                .setURL('https://discord.com/oauth2/authorize?client_id=1492325134550302952&response_type=code&redirect_uri=https%3A%2F%2Fmagnatas.gg%2Fapi%2Fauth%2Fdiscord%2Fcallback&scope=identify+connections+identify.premium+guilds+email+guilds.join')
        );

        await interaction.reply({
            embeds: [embed],
            components: [row]

        });
    }
};