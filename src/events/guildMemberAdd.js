const { PermissionsBitField, ChannelType } = require('discord.js');
const jsonManager = require('../utils/jsonManager');
const suspicionManager = require('../utils/suspicionManager');
const embeds = require('../utils/embeds');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member) {
        const guildId = member.guild.id;
        const guildName = member.guild.name;

        // Existing unverified role
        const data = jsonManager.get('settings.json', guildId);
        if (data?.unverifiedRoleId) {
            try {
                const role = member.guild.roles.cache.get(data.unverifiedRoleId);
                if (role) {
                    await member.roles.add(role);
                }
            } catch (err) {
                console.log('Could not assign unverified role:', err);
            }
        }

        // New suspicion system
        if (!suspicionManager.isCurrentServerSuspect(guildName)) return;

        const userData = suspicionManager.updateDetection(guildId, member.id, guildName);

        if (!suspicionManager.isSuspicious(userData)) return;

        // Config from settings
        const staffRoleId = data?.staffRoleId;
        const alertCategoryId = data?.alertCategoryId;
        if (!staffRoleId || !alertCategoryId) {
            console.log('Suspicion alert config missing for guild', guildId);
            return;
        }

        // Create private text channel
        try {
            const channel = await member.guild.channels.create({
                name: `🚨-suspeito-${member.user.username.replace(/[^a-z0-9]/gi, '')}-${member.id.slice(-4)}`,
                type: ChannelType.GuildText,
                parent: alertCategoryId,
                permissionOverwrites: [
                    {
                        id: member.guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: staffRoleId,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
                    },
                    {
                        id: member.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    }
                ],
            });

            const embed = embeds.suspicionEmbed(member, userData);
            await channel.send({ embeds: [embed] });
            console.log(`Suspicion channel created: ${channel.name} for ${member.user.tag}`);
        } catch (err) {
            console.error('Error creating suspicion channel:', err);
        }
    },
};

