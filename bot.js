import { readFile, writeFile, rename } from 'node:fs/promises';

// id is also the Mini App start parameter. Only exact command names are accepted.
export const gifts = [
  ['love','❤️','люблю','love','Пульсирующее сердце','Beating heart','Сердечко тук-тук'],
  ['flower','🌹','цветок','flower','Роза из звёздной пыли','Stardust rose','Блестящая розочка'],
  ['kiss','🐰','целую','kiss','Кролик посылает воздушный поцелуй','A bunny blows a kiss','Зайка шлёт воздушный чмок ♡'],
  ['orbit','🪐','орбита','orbit','Планета с ледяными кольцами','Planet with icy rings','Планетка в колечках'],
  ['aurora','🌌','сияние','aurora','Полярное сияние над горами','Northern lights over mountains','Небо в пастельных лентах'],
  ['sakura','🌸','сакура','sakura','Лепестки на ветру','Cherry blossoms in the breeze','Лепесточки летят к тебе'],
  ['fireworks','🎆','салют','fireworks','Салют над заливом','Fireworks over the bay','Праздничные искорки'],
  ['ocean','🪼','океан','ocean','Светящиеся медузы','Glowing jellyfish','Медузки плывут обниматься'],
  ['prism','💎','призма','prism','Вращающийся кристалл','Spinning crystal','Сверкающий кристаллик']
];

const texts = {
  ru: {
    ready:'✅ Всё подключено', missing:'Подключение пока не подтверждено', off:'Бот отключён',
    rights:'⚠️ Подключено, но нет права отвечать', retry:'Не удалось проверить подключение. Попробуй ещё раз.',
    connect:'🔗 Подключить бота', copy:'Скопировать', settings:'Открыть настройки Telegram',
    check:'Проверить подключение', commands:'✨ Команды', back:'‹ Назад', language:'🌐 Язык',
    steps:'1. Скопируй имя бота.\n2. В настройках Telegram открой «Автоматизация чатов» или «Telegram Business → Чат-боты».\n3. Вставь имя, выбери нужные чаты, разреши ответы и сохрани.',
    intro:'Отправь команду в личном чате с другом. Вместо неё появится кнопка с анимацией.',
    hint:'Уже подключал? Отправь .цветок в разрешённом личном чате, чтобы обновить статус.',
    help:'В подключённом личном чате отправь одну команду с точкой. Для смены языка вернись в меню.',
    gift:'Для тебя'
  },
  en: {
    ready:'✅ All connected', missing:'Connection not confirmed yet', off:'Bot disconnected',
    rights:'⚠️ Connected, but replies are disabled', retry:'Could not check the connection. Please retry.',
    connect:'🔗 Connect bot', copy:'Copy', settings:'Open Telegram settings',
    check:'Check connection', commands:'✨ Commands', back:'‹ Back', language:'🌐 Language',
    steps:'1. Copy the bot username.\n2. In Telegram settings open Chat Automation or Telegram Business → Chatbots.\n3. Paste the username, choose chats, allow replies and save.',
    intro:'Send a command in a private chat with a friend. It turns into a button that opens an animation.',
    hint:'Already connected? Send .flower in an enabled private chat to refresh the status.',
    help:'Send one command including the dot in a connected private chat. Return to the menu to change language.',
    gift:'For you'
  },
  fem: {
    ready:'✅ Всё подключено, солнышко ♡', missing:'Пока не вижу подключение :з', off:'Ботик отключён',
    rights:'⚠️ Я подключён, но мне нужно право отвечать', retry:'Не получилось проверить, попробуй ещё разок ♡',
    connect:'🎀 Подключить бота', copy:'Скопировать', settings:'В настройки Telegram →',
    check:'Проверить подключение', commands:'✨ Команды', back:'‹ Назад', language:'🌐 Язык',
    steps:'1. Скопируй мой юз :з\n2. В настройках Telegram найди «Автоматизация чатов» или «Telegram Business → Чат-боты».\n3. Вставь юз, выбери чаты, разреши ответы и сохрани ♡',
    intro:'Напиши команду в личке, и я превращу её в кнопочку с анимацией ♡',
    hint:'Уже всё настроил? Напиши .цветок в подключённой личке, я проверю ♡',
    help:'Отправь одну команду с точкой в подключённой личке. Лови красоту :з',
    gift:'Тебе, солнышко ♡'
  }
};
const languages = {ru:'Русский', en:'English', fem:'Фембойский 🎀'};
const button = (text, callback_data) => ({text,callback_data});
const picker = () => ({
  text:'<b>LOVE.ME</b>\n\nВыбери язык · Choose your language',
  reply_markup:{inline_keyboard:Object.entries(languages).map(([id,label])=>[button(label,'lang:'+id)])}
});
const connected = c => Boolean(c?.is_enabled && c.rights?.can_reply);
const status = c => !c ? 'missing' : !c.is_enabled ? 'off' : connected(c) ? 'ready' : 'rights';

export async function fileStore(path) {
  let records = {};
  try { records = JSON.parse(await readFile(path,'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return {
    get: id => records[id] || {},
    async set(id, record) {
      records[id] = record;
      await writeFile(path+'.tmp',JSON.stringify(records),{mode:0o600});
      await rename(path+'.tmp',path);
    }
  };
}

export function createBot(api, store, username, miniAppUrl) {
  const name = '@'+username;
  function menu(lang, state, page) {
    const t = texts[lang];
    const action = (label,id) => [button(label,id+':'+lang)];
    const rows = [];
    let body = '<b>LOVE.ME</b>\n'+t[state]+'\n\n';
    if (page === 'commands' && state === 'ready') {
      body += '<b>'+t.commands+'</b>\n\n'+gifts.map(g =>
        g[1]+' <code>.'+g[lang==='en'?3:2]+'</code> — '+g[lang==='en'?5:lang==='fem'?6:4]
      ).join('\n')+'\n\n'+t.help;
      rows.push(action(t.back,'home'));
    } else {
      if (state === 'ready') {
        body += t.intro;
        rows.push(action(t.commands,'commands'));
      } else {
        body += t.intro+'\n\n<code>'+name+'</code>\n'+t.steps+'\n\n'+t.hint;
        rows.push([{text:t.connect+' · '+t.copy,copy_text:{text:name}}],
                  [{text:t.settings,url:'tg://settings/business'}],action(t.check,'check'));
      }
      rows.push(action(t.language,'languages'));
    }
    return {text:body,reply_markup:{inline_keyboard:rows}};
  }

  async function display(chat, view, messageId) {
    const payload = {chat_id:chat,parse_mode:'HTML',...view};
    const method = messageId ? 'editMessageText' : 'sendMessage';
    if (messageId) payload.message_id=messageId;
    try {
      return await api(method,payload);
    } catch (error) {
      if (/message is not modified/i.test(error.message)) return;
      if (/BUTTON_URL_INVALID|wrong http url|unsupported url|url.*invalid/i.test(error.message)) {
        payload.reply_markup.inline_keyboard = payload.reply_markup.inline_keyboard.filter(row=>!row[0].url);
        return api(method,payload);
      }
      throw error;
    }
  }

  async function remember(c, notify) {
    const id = c.user.id;
    const prev = store.get(id);
    if (!c.is_enabled && prev.connection && prev.connection !== c.id) return;
    if (prev.connection !== c.id || prev.state !== status(c)) {
      await store.set(id,{...prev,connection:c.id,state:status(c)});
      if (notify && prev.lang) {
        try {
          await display(c.user_chat_id || id, menu(prev.lang,status(c),'home'));
        } catch {
          // A blocked bot chat must not interrupt an authorized business command.
          console.warn('Could not deliver the connection status');
        }
      }
    }
  }

  async function refresh(id) {
    const record = store.get(id);
    if (!record.connection) return 'missing';
    try {
      const c = await api('getBusinessConnection',{business_connection_id:record.connection});
      if (String(c.user.id)!==String(id)) return 'missing';
      await remember(c,false);
      return status(c);
    } catch { return 'retry'; }
  }

  return async function handle(update) {
    if (update.business_connection) return remember(update.business_connection,true);
    const q = update.callback_query;
    const msg = q?.message || update.message;
    if (q || msg) {
      if (q) await api('answerCallbackQuery',{callback_query_id:q.id}).catch(()=>{});
      const id = (q?.from || msg?.from)?.id;
      if (!id || msg?.chat.type !== 'private' || msg.chat.id !== id || msg.business_connection_id) return;
      const record = store.get(id);
      let lang = record.lang;
      let page = 'home';
      if (q) {
        const match = /^(lang|check|commands|home|languages):(ru|en|fem)$/.exec(q.data || '');
        if (!match) return;
        page = match[1];
        if (page==='lang' || !lang) lang=match[2];
        if (record.lang !== lang) await store.set(id,{...record,lang});
      } else {
        const cmd = msg.text?.split(/[@\s]/)[0];
        if (cmd==='/language') page='languages';
        if (cmd==='/commands') page='commands';
        if (cmd==='/start') page='languages';
      }
      if (!lang || page==='languages') return display(id,picker(),q?.message.message_id);
      const state = await refresh(id);
      // A fresh status message gives feedback even when the status hasn't changed.
      return display(id,menu(lang,state,page),page==='check' ? undefined : q?.message.message_id);
    }

    const m = update.business_message || update.edited_business_message;
    if (!m?.business_connection_id || m.chat?.type!=='private' || m.sender_business_bot || m.forward_origin) return;
    const text = (m.text || '').trim().toLowerCase().replace(/[.!?]+$/,'');
    const key = text==='люблю' ? 'люблю' : text.startsWith('.') ? text.slice(1) : '';
    const gift = gifts.find(g=>g[2]===key || g[3]===key);
    if (!gift) return;
    const c = await api('getBusinessConnection',{business_connection_id:m.business_connection_id});
    if (m.from?.id!==c.user.id) return;
    await remember(c,true);
    if (!connected(c)) return;
    if (gift[0] === 'kiss') {
      return api('editMessageMedia', {
        business_connection_id:m.business_connection_id, chat_id:m.chat.id, message_id:m.message_id,
        media:{type:'animation',media:'attach://kiss',width:480,height:640}
      });
    }
    const url = new URL(miniAppUrl);
    url.searchParams.set('startapp',gift[0]);
    const t = texts[store.get(c.user.id).lang || 'ru'];
    return api('editMessageText',{
      business_connection_id:m.business_connection_id,chat_id:m.chat.id,message_id:m.message_id,
      text:'\u2063',reply_markup:{inline_keyboard:[[{text:t.gift+' '+gift[1],url:url.href}]]}
    });
  };
}
