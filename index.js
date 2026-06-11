require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Events,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('clientReady', async () => {
  console.log(`✅ Bot online: ${client.user.tag}`);

  const canalTicket = client.channels.cache.find(c => c.name === 'tickets');

  if (!canalTicket) {
    return console.log('❌ Canal "tickets" não encontrado.');
  }

  const botaoTicket = new ButtonBuilder()
    .setCustomId('abrir_ticket')
    .setLabel('🎫 Abrir Ticket')
    .setStyle(ButtonStyle.Primary);

  await canalTicket.send({
  content: '🎫 **DSing Community | Atendimento**\n\nSe precisar de suporte ou desejar contratar algum serviço, abra um ticket utilizando o botão abaixo.\n\n📚 Slides Escolares\n🎨 Artes para Redes Sociais\n🖼️ Logos e Banners\n\nNossa equipe responderá o mais rápido possível.',
    components: [new ActionRowBuilder().addComponents(botaoTicket)]
  });

  console.log('✅ Mensagem de ticket enviada.');
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'abrir_ticket') {
    const canal = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory
          ]
        }
      ]
    });

    const botaoFechar = new ButtonBuilder()
      .setCustomId('fechar_ticket')
      .setLabel('🔒 Fechar Ticket')
      .setStyle(ButtonStyle.Danger);

    await canal.send({
      content: `🎫 Ticket aberto por ${interaction.user}\nExplique seu pedido aqui.`,
      components: [new ActionRowBuilder().addComponents(botaoFechar)]
    });

    return interaction.reply({
      content: `✅ Ticket criado: ${canal}`,
      ephemeral: true
    });
  }

  if (interaction.customId === 'fechar_ticket') {
    await interaction.reply('🔒 Fechando ticket...');
    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 3000);
  }
});

client.login(process.env.TOKEN);
