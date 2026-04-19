const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bane um usuário do servidor permanentemente')
        .addUserOption(option => option.setName('user').setDescription('Usuário para banir').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Motivo do banimento'))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'Nenhum motivo fornecido';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ Usuário não encontrado no servidor.', ephemeral: true });
        }

        try {
            await member.ban({ reason });

            const embed = new EmbedBuilder()
                .setTitle('🔨 Usuário Banido')
                .setColor(0xFF0000)
                .addFields(
                    { name: 'Usuário', value: `${user.tag} (${user.id})`, inline: true },
                    { name: 'Motivo', value: reason, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            return interaction.reply({ content: '❌ Não consegui banir este usuário. Verifique minhas permissões.', ephemeral: true });
        }
    },
};
