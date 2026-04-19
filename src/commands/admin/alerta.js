const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('alerta')
    .setDescription('Envía alerta por DM ou canal')
    .addStringOption(option => option.setName('mensagem').setDescription('Mensagem do alerta').setRequired(true))
    .addUserOption(option => option.setName('user').setDescription('DM para user (opcional)').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const msg = interaction.options.getString('mensagem');
    const targetUser = interaction.options.getUser('user');
    const embed = new EmbedBuilder()
      .setTitle('🚨 Alerta Magnatas!')
      .setDescription(msg)
      .setColor('Red')
      .setTimestamp();

    if (targetUser) {
      try {
        await targetUser.send({ embeds: [embed] });
        return interaction.reply({ content: `✅ Alerta DM enviada a ${targetUser}!`, ephemeral: true });
      } catch (error) {
        console.log('DM failed:', error);
        return interaction.reply({ content: '❌ DM fechada, enviado aqui.', embeds: [embed] });
      }
    }

    await interaction.reply({ embeds: [embed] });
  },
};
