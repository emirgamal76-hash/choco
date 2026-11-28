// ChocoStore ticket bot: setiap order dari web otomatis bikin channel ticket di Discord.
// Setup:
//   npm init -y && npm i discord.js@14 express cors dotenv
//   .env berisi: TOKEN, GUILD_ID, CATEGORY_ID, STAFF_ROLE_ID, ALLOWED_ORIGIN (mis. https://chocostore.id), PORT
//   Di Developer Portal aktifkan "Server Members Intent". Beri bot izin Manage Channels.
//   Jalankan: node server.js  (di VPS/hosting, pasang HTTPS lalu isi API_URL di web)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const {
  Client, GatewayIntentBits, ChannelType, PermissionFlagsBits,
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
} = require("discord.js");

const { TOKEN, GUILD_ID, CATEGORY_ID, STAFF_ROLE_ID, ALLOWED_ORIGIN, PORT = 3000 } = process.env;
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
const rp = (n) => "Rp. " + Number(n).toLocaleString("id-ID");
const clean = (s, max) => String(s || "").replace(/[`@]/g, "").slice(0, max);

const app = express();
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: "20kb" }));

const last = new Map(); // anti-spam: 1 order / 20 detik per IP
app.post("/order", async (req, res) => {
  try {
    const ip = req.ip, now = Date.now();
    if (now - (last.get(ip) || 0) < 20000) return res.status(429).json({ error: "slow down" });
    last.set(ip, now);

    const o = req.body || {};
    const items = Array.isArray(o.items) ? o.items.slice(0, 30) : [];
    if (!o.username || !items.length) return res.status(400).json({ error: "bad order" });

    const guild = await client.guilds.fetch(GUILD_ID);
    const username = clean(o.username, 16), id = clean(o.id, 12) || "ORDER";

    // cari member Discord (opsional) supaya langsung ditambah ke ticket
    let member = null;
    const dcName = clean(o.discord, 40);
    if (dcName) member = (await guild.members.search({ query: dcName, limit: 1 })).first() || null;

    const overwrites = [
      { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: STAFF_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
      { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
    ];
    if (member) overwrites.push({ id: member.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });

    const channel = await guild.channels.create({
      name: `ticket-${username}-${id}`.toLowerCase().replace(/[^a-z0-9_-]/g, ""),
      type: ChannelType.GuildText,
      parent: CATEGORY_ID,
      permissionOverwrites: overwrites,
    });

    const embed = new EmbedBuilder()
      .setTitle(`Order ${id}`)
      .setColor(0xd29a52)
      .addFields(
        { name: "Player", value: `${username} (${clean(o.edition, 10)})`, inline: true },
        { name: "Discord", value: member ? `<@${member.id}>` : dcName || "-", inline: true },
        { name: "Items", value: items.map((x) => `• ${clean(x.name, 60)} (${rp(x.price)})`).join("\n") },
        { name: "Total", value: rp(items.reduce((s, x) => s + Number(x.price || 0), 0)) },
      )
      .setFooter({ text: "ChocoStore" });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("close_ticket").setLabel("Close ticket").setStyle(ButtonStyle.Danger),
    );
    await channel.send({
      content: `<@&${STAFF_ROLE_ID}>${member ? ` <@${member.id}>` : ""} pesanan baru masuk. Admin akan kirim detail pembayaran di sini.`,
      embeds: [embed],
      components: [row],
    });

    res.json({ ok: true, url: `https://discord.com/channels/${guild.id}/${channel.id}` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed" });
  }
});

client.on("interactionCreate", async (i) => {
  if (!i.isButton() || i.customId !== "close_ticket") return;
  if (!i.member.roles.cache.has(STAFF_ROLE_ID)) return i.reply({ content: "Hanya staff yang bisa menutup ticket.", ephemeral: true });
  await i.reply("Ticket ditutup, channel dihapus dalam 5 detik.");
  setTimeout(() => i.channel.delete().catch(() => {}), 5000);
});

client.once("ready", () => {
  console.log(`Bot online sebagai ${client.user.tag}`);
  app.listen(PORT, () => console.log(`API jalan di port ${PORT}`));
});
client.login(TOKEN);
