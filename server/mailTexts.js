const SITE = "You like gambling?";

const TEXTS = {
    en: {
        hello: (name) => `Hi ${name}!`,
        lasts: "The code works once, for 15 minutes.",
        foot: "This email was sent automatically by",
        reset: {
            subject: "Your code for a new password",
            text: "Somebody asked for a new password for your account. If it was you, type this code into the website:",
            ignore: "It wasn't you? Then just ignore this email: without the code, nothing changes. Never give the code to anyone.",
        },
        confirm: {
            subject: "Confirm your email address",
            text: "This code confirms that you can read the emails sent to this address. Type it into the website:",
            ignore: "It wasn't you? Then just ignore this email, and your address isn't used.",
        },
        none: {
            subject: "Your account has no password",
            text: "Somebody asked for a new password for this email address. Your account has no password, because you log in with Google. Choose \"Continue with Google\" on the website and you're in.",
            ignore: "It wasn't you? Then just ignore this email, nothing changes.",
        },
    },
    de: {
        hello: (name) => `Hi ${name}!`,
        lasts: "Der Code gilt einmal und 15 Minuten lang.",
        foot: "Diese E-Mail kommt automatisch von",
        reset: {
            subject: "Dein Code für ein neues Passwort",
            text: "Jemand möchte ein neues Passwort für deinen Account. Wenn du das warst, gib diesen Code auf der Website ein:",
            ignore: "Das warst du nicht? Dann ignoriere diese E-Mail einfach: Ohne den Code ändert sich nichts. Gib den Code nie weiter.",
        },
        confirm: {
            subject: "Bestätige deine E-Mail-Adresse",
            text: "Dieser Code bestätigt, dass du die E-Mails an diese Adresse lesen kannst. Gib ihn auf der Website ein:",
            ignore: "Das warst du nicht? Dann ignoriere diese E-Mail einfach, und deine Adresse wird nicht verwendet.",
        },
        none: {
            subject: "Dein Account hat kein Passwort",
            text: "Jemand möchte ein neues Passwort für diese E-Mail-Adresse. Dein Account hat kein Passwort, weil du dich mit Google anmeldest. Wähl auf der Website „Weiter mit Google“, und schon bist du drin.",
            ignore: "Das warst du nicht? Dann ignoriere diese E-Mail einfach, es ändert sich nichts.",
        },
    },
    uk: {
        hello: (name) => `Привіт, ${name}!`,
        lasts: "Код діє один раз і лише 15 хвилин.",
        foot: "Цей лист автоматично надіслав сайт",
        reset: {
            subject: "Код для нового пароля",
            text: "Хтось хоче змінити пароль до твого акаунта. Якщо це ти, введи на сайті цей код:",
            ignore: "Це не ти? Тоді просто не зважай на цей лист: без коду нічого не зміниться. Нікому не показуй код.",
        },
        confirm: {
            subject: "Підтвердь свою пошту",
            text: "Цей код підтверджує, що ти можеш читати листи на цю адресу. Введи його на сайті:",
            ignore: "Це не ти? Тоді просто не зважай на цей лист, і адресу ніхто не використає.",
        },
        none: {
            subject: "У твого акаунта немає пароля",
            text: "Хтось попросив новий пароль для цієї адреси. У твого акаунта немає пароля, бо вхід у нього через Google. Натисни на сайті «Продовжити з Google», і все.",
            ignore: "Це не ти? Тоді просто не зважай на цей лист, нічого не зміниться.",
        },
    },
    ru: {
        hello: (name) => `Привет, ${name}!`,
        lasts: "Код действует один раз и только 15 минут.",
        foot: "Это письмо автоматически отправил сайт",
        reset: {
            subject: "Код для нового пароля",
            text: "Кто-то хочет сменить пароль от твоего аккаунта. Если это ты, введи на сайте этот код:",
            ignore: "Это не ты? Тогда просто не обращай внимания на это письмо: без кода ничего не изменится. Никому не показывай код.",
        },
        confirm: {
            subject: "Подтверди свою почту",
            text: "Этот код подтверждает, что ты можешь читать письма на этот адрес. Введи его на сайте:",
            ignore: "Это не ты? Тогда просто не обращай внимания на это письмо, и адрес никто не использует.",
        },
        none: {
            subject: "У твоего аккаунта нет пароля",
            text: "Кто-то запросил новый пароль для этого адреса. У твоего аккаунта нет пароля, потому что вход в него через Google. Нажми на сайте «Продолжить с Google», и всё.",
            ignore: "Это не ты? Тогда просто не обращай внимания на это письмо, ничего не изменится.",
        },
    },
    fr: {
        hello: (name) => `Salut ${name} !`,
        lasts: "Le code marche une seule fois, pendant 15 minutes.",
        foot: "Cet e-mail a été envoyé automatiquement par",
        reset: {
            subject: "Ton code pour un nouveau mot de passe",
            text: "Quelqu'un a demandé un nouveau mot de passe pour ton compte. Si c'était toi, saisis ce code sur le site :",
            ignore: "Ce n'était pas toi ? Alors ignore simplement cet e-mail : sans le code, rien ne change. Ne donne jamais le code à personne.",
        },
        confirm: {
            subject: "Confirme ton adresse e-mail",
            text: "Ce code confirme que tu peux lire les e-mails envoyés à cette adresse. Saisis-le sur le site :",
            ignore: "Ce n'était pas toi ? Alors ignore simplement cet e-mail, et ton adresse ne sera pas utilisée.",
        },
        none: {
            subject: "Ton compte n'a pas de mot de passe",
            text: "Quelqu'un a demandé un nouveau mot de passe pour cette adresse e-mail. Ton compte n'a pas de mot de passe, car tu te connectes avec Google. Choisis « Continuer avec Google » sur le site, et c'est tout.",
            ignore: "Ce n'était pas toi ? Alors ignore simplement cet e-mail, rien ne change.",
        },
    },
    es: {
        hello: (name) => `¡Hola, ${name}!`,
        lasts: "El código sirve una sola vez, durante 15 minutos.",
        foot: "Este correo lo ha enviado automáticamente",
        reset: {
            subject: "Tu código para una contraseña nueva",
            text: "Alguien ha pedido una contraseña nueva para tu cuenta. Si has sido tú, escribe este código en la web:",
            ignore: "¿No has sido tú? Entonces ignora este correo: sin el código no cambia nada. No le des el código a nadie.",
        },
        confirm: {
            subject: "Confirma tu dirección de correo",
            text: "Este código confirma que puedes leer los correos que llegan a esta dirección. Escríbelo en la web:",
            ignore: "¿No has sido tú? Entonces ignora este correo y tu dirección no se usará.",
        },
        none: {
            subject: "Tu cuenta no tiene contraseña",
            text: "Alguien ha pedido una contraseña nueva para esta dirección de correo. Tu cuenta no tiene contraseña, porque inicias sesión con Google. Elige «Continuar con Google» en la web y ya está.",
            ignore: "¿No has sido tú? Entonces ignora este correo, no cambia nada.",
        },
    },
    pt: {
        hello: (name) => `Oi, ${name}!`,
        lasts: "O código funciona uma única vez, por 15 minutos.",
        foot: "Este e-mail foi enviado automaticamente por",
        reset: {
            subject: "Seu código para uma senha nova",
            text: "Alguém pediu uma senha nova para a sua conta. Se foi você, digite este código no site:",
            ignore: "Não foi você? Então ignore este e-mail: sem o código, nada muda. Nunca passe o código a ninguém.",
        },
        confirm: {
            subject: "Confirme seu endereço de e-mail",
            text: "Este código confirma que você consegue ler os e-mails enviados a este endereço. Digite-o no site:",
            ignore: "Não foi você? Então ignore este e-mail, e seu endereço não será usado.",
        },
        none: {
            subject: "Sua conta não tem senha",
            text: "Alguém pediu uma senha nova para este endereço de e-mail. Sua conta não tem senha, porque você entra com o Google. Escolha \"Entrar com o Google\" no site e pronto.",
            ignore: "Não foi você? Então ignore este e-mail, nada muda.",
        },
    },
    pl: {
        hello: (name) => `Cześć, ${name}!`,
        lasts: "Kod działa tylko raz, przez 15 minut.",
        foot: "Tę wiadomość wysłała automatycznie strona",
        reset: {
            subject: "Twój kod do nowego hasła",
            text: "Ktoś poprosił o nowe hasło do twojego konta. Jeśli to ty, wpisz ten kod na stronie:",
            ignore: "To nie ty? W takim razie zignoruj tę wiadomość: bez kodu nic się nie zmieni. Nikomu nie podawaj kodu.",
        },
        confirm: {
            subject: "Potwierdź swój adres e-mail",
            text: "Ten kod potwierdza, że możesz czytać wiadomości wysyłane na ten adres. Wpisz go na stronie:",
            ignore: "To nie ty? W takim razie zignoruj tę wiadomość, a twój adres nie zostanie użyty.",
        },
        none: {
            subject: "Twoje konto nie ma hasła",
            text: "Ktoś poprosił o nowe hasło dla tego adresu e-mail. Twoje konto nie ma hasła, bo logujesz się przez Google. Wybierz na stronie „Kontynuuj z Google” i gotowe.",
            ignore: "To nie ty? W takim razie zignoruj tę wiadomość, nic się nie zmieni.",
        },
    },
};

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

const safe = (text) => text.replace(/[&<>"]/g, (letter) => ENTITIES[letter]);

const paragraph = (text, style = "") => `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#2e2f42;${style}">${text}</p>`;

export const mailFor = ({ kind, language, name, code = null, site }) => {
    const words = Object.hasOwn(TEXTS, language) ? TEXTS[language] : TEXTS.en;
    const { subject, text, ignore } = words[kind];
    const shown = code?.match(/.{4}/g).join(" ");
    const hello = words.hello(name.replace(/\s+/g, " ").slice(0, 60));
    return {
        subject,
        text: [hello, text, ...(shown ? [shown, words.lasts] : []), ignore, `${words.foot} ${SITE}\n${site}`].join("\n\n"),
        html: `<div lang="${Object.hasOwn(TEXTS, language) ? language : "en"}" style="max-width:520px;margin:0 auto;padding:28px 24px;font-family:Arial,Helvetica,sans-serif">
${paragraph(safe(hello), "font-weight:700")}
${paragraph(safe(text))}
${shown ? `${paragraph(shown, "padding:16px;border-radius:10px;background:#f3f4ff;font-size:30px;font-weight:700;letter-spacing:3px;text-align:center")}\n${paragraph(safe(words.lasts))}` : ""}
${paragraph(safe(ignore), "color:#6b6d7f;font-size:14px")}
${paragraph(`${safe(words.foot)} <a href="${site}" style="color:#747bff">${SITE}</a>`, "margin:0;padding-top:16px;border-top:1px solid #e3e5ee;color:#6b6d7f;font-size:13px")}
</div>`,
    };
};
