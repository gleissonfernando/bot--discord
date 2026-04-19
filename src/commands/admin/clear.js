const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Apaga uma quantidade específica de mensagens do canal')
        .addIntegerOption(option =>
            option.setName('quantidade')
                .setDescription('Quantidade de mensagens para apagar (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const amount = interaction.options.getInteger('quantidade');

        try {
            const deletedMessages = await interaction.channel.bulkDelete(amount, true);

            return interaction.reply({
                content: `✅ Sucesso! Foram apagadas ${deletedMessages.size} mensagens.`,
                ephemeral: true
            });
        } catch (error) {
            console.error(error);

            if (error.code === 50035 || error.message.includes('14 days')) {
                return interaction.reply({
                    content: '❌ Algumas mensagens não puderam ser apagadas porque têm mais de 14 dias. O Discord não permite a remoção em massa de mensagens antigas.',
                    ephemeral: true
                });
            }

            return interaction.reply({
                content: '❌ Ocorreu um erro ao tentar apagar as mensagens. Verifique minhas permissões no canal.',
                ephemeral: true
            });
        }
    },
};
