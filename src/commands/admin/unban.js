const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Remove o banimento de um usuário')
        .addStringOption(option => option.setName('id').setDescription('ID do usuário banido').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Motivo do desbanimento'))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const userId = interaction.options.getString('id');
        const reason = interaction.options.getString('reason') || 'Nenhum motivo fornecido';

        try {
            await interaction.guild.members.unban(userId, reason);

            const embed = new EmbedBuilder()
                .setTitle('🔓 Usuário Desbanido')
                .setColor(0x00FF00)
                .addFields(
                    { name: 'ID do Usuário', value: userId, inline: true },
                    { name: 'Motivo', value: reason, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            return interaction.reply({ content: '❌ Não consegui desbanir este usuário. Verifique se o ID está correto.', ephemeral: true });
        }
    },
};
