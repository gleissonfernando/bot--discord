const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionOverwrites, PermissionsBitField } = require('discord.js');
const jsonManager = require('../utils/jsonManager');
const { settings } = require('../database/settings.json'); // Static for now

class CallSystem {
    constructor() {}

    async handleCreateInit(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: '❌ Apenas administradores podem criar calls.', ephemeral: true });
        }

        const modal = new ModalBuilder()
            .setCustomId('modal_call_create')
            .setTitle('Criar Call Privada');

        const nameInput = new TextInputBuilder()
            .setCustomId('call_name')
            .setLabel('Nome da Call')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Call Magnata VIP')
            .setRequired(true)
            .setMaxLength(50);

        const maxInput = new TextInputBuilder()
            .setCustomId('call_max')
            .setLabel('Limite de Pessoas')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('10')
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(3);

        const roleInput = new TextInputBuilder()
            .setCustomId('call_role')
            .setLabel('Nome do Cargo Auto')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Call VIP')
            .setRequired(true)
            .setMaxLength(50);

        const privateInput = new TextInputBuilder()
            .setCustomId('call_private')
            .setLabel('Privada? (yes/no)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('yes')
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(nameInput),
            new ActionRowBuilder().addComponents(maxInput),
            new ActionRowBuilder().addComponents(roleInput),
            new ActionRowBuilder().addComponents(privateInput)
        );

        await interaction.showModal(modal);
    }

    async handleModalCreate(interaction) {
        const guildId = interaction.guildId;
        const ownerId = interaction.user.id;

        const name = interaction.fields.getTextInputValue('call_name');
        const maxStr = interaction.fields.getTextInputValue('call_max');
        const roleName = interaction.fields.getTextInputValue('call_role');
        const privateStr = interaction.fields.getTextInputValue('call_private').toLowerCase();

        const maxUsers = parseInt(maxStr) || 10;
        const isPrivate = privateStr === 'yes' || privateStr === 'true';

        try {
            // Create role
            let role = interaction.guild.roles.cache.find(r => r.name === roleName);
            if (!role) {
                role = await interaction.guild.roles.create({
                    name: roleName,
                    color: 0x00FFFF, // Cyan
                    reason: `Call auto-role for ${name}`
                });
            }

            // Permission overwrites for voice
            const overwrites = [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect]
                },
                {
                    id: role.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak]
                },
                {
                    id: interaction.client.user.id,
                    allow: [PermissionsBitField.Flags.ManageChannels]
                },
                {
                    id: ownerId,
                    allow: [PermissionsBitField.Flags.ManageChannels, PermissionsBitField.Flags.ViewChannel]
                }
            ];

            if (!isPrivate) {
                overwrites[0].deny = []; // Public
            }

            // Create voice channel
            const voiceChannel = await interaction.guild.channels.create({
                name: name,
                type: ChannelType.GuildVoice,
                permissionOverwrites: overwrites,
                reason: `Call privada criada por ${interaction.user.tag}`
            });

            // Assign role to owner
            const ownerMember = await interaction.guild.members.fetch(ownerId);
            await ownerMember.roles.add(role.id);

            // Track call
            let callsData = jsonManager.get('calls.json', guildId) || { calls: [] };
            const callId = voiceChannel.id;
            callsData.calls.push({
                id: callId,
                name,
                ownerId,
                members: [ownerId],
                maxUsers,
                roleId: role.id,
                channelId: voiceChannel.id,
                private: isPrivate,
                emptySince: null
            });
            jsonManager.set('calls.json', guildId, callsData);

            // Send control panel in interaction channel
            const embed = new EmbedBuilder()
                .setTitle(`⌬ Call Criada: ${name}`)
                .setDescription(`**Canal:** ${voiceChannel}\n**Cargo:** ${role}\n**Limite:** ${maxUsers}\n**Privada:** ${isPrivate ? 'Sim 🔒' : 'Não 🔓'}\n**Dono:** <@${ownerId}>`)
                .setColor(isPrivate ? 0xFF0000 : 0x00FF00)
                .setFooter({ text: 'Bot Magnatas • Call System' });

            const row = new ActionRowBuilder().addComponents(
                isPrivate ? new ButtonBuilder()
                    .setCustomId(`call_add_${callId}`)
                    .setLabel('Adicionar Pessoa')
                    .setStyle(ButtonStyle.Primary) : null,
                new ButtonBuilder()
                    .setCustomId(`call_delete_${callId}`)
                    .setLabel('Apagar Call')
                    .setStyle(ButtonStyle.Danger)
            ).components.filter(Boolean); // Filter null

            await interaction.reply({ embeds: [embed], components: [row] });

        } catch (err) {
            console.error(err);
            interaction.reply({ content: '❌ Erro ao criar call. Verifique permissões.', ephemeral: true });
        }
    }

    async handleAddButton(interaction) {
        const callId = interaction.customId.split('_')[2];
        const guildId = interaction.guildId;

        const callsData = jsonManager.get('calls.json', guildId);
        if (!callsData) return interaction.reply({ content: '❌ Call não encontrada.', ephemeral: true });

        const call = callsData.calls.find(c => c.id === callId);
        if (!call || interaction.user.id !== call.ownerId) {
            return interaction.reply({ content: '❌ Apenas o dono pode adicionar.', ephemeral: true });
        }

        if (call.members.length >= call.maxUsers) {
            return interaction.reply({ content: '❌ Limite atingido.', ephemeral: true });
        }

        // Modal for user ID or mention
        const modal = new ModalBuilder()
            .setCustomId(`modal_call_add_${callId}`)
            .setTitle('Adicionar à Call');

        const userInput = new TextInputBuilder()
            .setCustomId('user_id')
            .setLabel('ID ou @user')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setPlaceholder('123456789');

        modal.addComponents(new ActionRowBuilder().addComponents(userInput));
        await interaction.showModal(modal);
    }

    async handleAddModal(interaction) {
        const callId = interaction.customId.split('_')[3];
        const input = interaction.fields.getTextInputValue('user_id');
        const userId = input.replace(/[<@!>]/g, '');

        const guildId = interaction.guildId;
        const callsData = jsonManager.get('calls.json', guildId);
        const call = callsData.calls.find(c => c.id === callId);
        if (!call || interaction.user.id !== call.ownerId) return;

        try {
            const member = await interaction.guild.members.fetch(userId);
            await member.roles.add(call.roleId);
            call.members.push(userId);

            jsonManager.set('calls.json', guildId, callsData);

            interaction.reply({ content: `✅ <@${userId}> adicionado à call!`, ephemeral: true });

        } catch (err) {
            interaction.reply({ content: '❌ Usuário não encontrado ou erro.', ephemeral: true });
        }
    }

    async handleDelete(interaction) {
        const callId = interaction.customId.split('_')[2];
        const guildId = interaction.guildId;

        const callsData = jsonManager.get('calls.json', guildId);
        const callIndex = callsData.calls.findIndex(c => c.id === callId);
        if (callIndex === -1) return interaction.reply({ content: '❌ Call não encontrada.', ephemeral: true });

        const call = callsData.calls[callIndex];
        if (interaction.user.id !== call.ownerId) return interaction.reply({ content: '❌ Apenas dono.', ephemeral: true });

        // Delete role if empty, delete channel
        try {
            const channel = interaction.guild.channels.cache.get(call.channelId);
            if (channel) await channel.delete();

            const role = interaction.guild.roles.cache.get(call.roleId);
            if (role && role.members.size === 0) await role.delete();

            callsData.calls.splice(callIndex, 1);
            jsonManager.set('calls.json', guildId, callsData);

            interaction.reply({ content: '🗑️ Call apagada.', ephemeral: true });

        } catch (err) {
            interaction.reply({ content: '❌ Erro ao apagar.', ephemeral: true });
        }
    }

    // Called from voiceStateUpdate for auto-delete
    async checkAutoDelete(oldState, newState) {
        const guildId = oldState.guild.id;
        const channel = oldState.channel;
        if (!channel || channel.type !== ChannelType.GuildVoice || !channel.name.startsWith('Call ')) return;

        const callsData = jsonManager.get('calls.json', guildId);
        if (!callsData) return;

        const call = callsData.calls.find(c => c.channelId === channel.id);
        if (!call) return;

        if (channel.members.size === 0) {
            if (!call.emptySince) {
                call.emptySince = Date.now();
            } else if (Date.now() - call.emptySince > 120000) { // 2min
                // Auto delete
                const guild = oldState.guild;
                try {
                    await channel.delete('Auto-delete vazia');
                    const role = guild.roles.cache.get(call.roleId);
                    if (role && role.members.size === 0) role.delete();

                    callsData.calls = callsData.calls.filter(c => c.id !== call.id);
                    jsonManager.set('calls.json', guildId, callsData);
                } catch (err) {
                    console.error('Auto-delete error:', err);
                }
            }
        } else {
            call.emptySince = null;
            jsonManager.set('calls.json', guildId, callsData);
        }
    }
}

module.exports = new CallSystem();
