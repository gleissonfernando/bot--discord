const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const jsonManager = require('../utils/jsonManager');

class VerificacaoSystem {
    constructor() {}

async handleButton(interaction) {
        const guildData = jsonManager.get('verification.json', interaction.guildId);

        if (!guildData) {
            return interaction.followUp({
                content: '❌ Sistema de verificação não configurado. Use /verificar setup.',
                ephemeral: true
            });
        }

        if (interaction.member.roles.cache.has(guildData.roleId)) {
            return interaction.followUp({
                content: '✅ Você já está verificado!',
                ephemeral: true
            });
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = Date.now() + 5 * 60 * 1000; // 5min

        const key = `${interaction.guildId}_${interaction.user.id}`;
        jsonManager.set('verification.json', key, {
            code,
            expires,
            roleId: guildData.roleId,
            guildId: interaction.guildId
        });

        const modal = new ModalBuilder()
            .setCustomId('modal_verificar')
            .setTitle('Verificação');

        const codeInput = new TextInputBuilder()
            .setCustomId('codigo_input')
            .setLabel(`Seu código: ${code}`)
            .setStyle(TextInputStyle.Short)
            .setMinLength(6)
            .setMaxLength(6)
            .setPlaceholder(code)
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(codeInput));
        await interaction.showModal(modal);
    }

async handleModal(interaction) {
        const key = `${interaction.guildId}_${interaction.user.id}`;
        const data = jsonManager.get('verification.json', key);

        if (!data) return interaction.reply({ content: '❌ Código inválido. Tente novamente.', ephemeral: true });

        if (Date.now() > data.expires) {
            jsonManager.delete('verification.json', key);
            return interaction.reply({ content: '⏰ Código expirou. Clique no botão.', ephemeral: true });
        }

        const inputCode = interaction.fields.getTextInputValue('codigo_input');

        if (inputCode !== data.code) {
            return interaction.reply({ content: '❌ Código incorreto!', ephemeral: true });
        }

        const guildData = jsonManager.get('verification.json', interaction.guildId);
        if (!guildData) return interaction.reply({ content: '❌ Config erro.', ephemeral: true });

        try {
            await interaction.member.roles.add(guildData.roleId);
            jsonManager.delete('verification.json', key);
            interaction.reply({ content: '🎉 Verificado com sucesso!', ephemeral: true });
        } catch (err) {
            console.error('Role add error:', err);
            interaction.reply({ content: '❌ Erro cargo (bot < role?).', ephemeral: true });
        }
    }
}

module.exports = new VerificacaoSystem();
