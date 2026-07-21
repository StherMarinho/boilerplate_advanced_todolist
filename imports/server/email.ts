import { Meteor } from 'meteor/meteor';
import { Email } from 'meteor/email';
import { serverSettings as settings } from '/imports/config/serverSettings';

const configureMailServer = () => {
    process.env.MAIL_URL = settings.mail_url_smtp;
};

// Sem SSR — monta o HTML diretamente como string:
/*export const getHTMLEmailTemplate = (title = settings.name, text = 'Message', footer) => {
	SSR.compileTemplate('htmlEmail', Assets.getText('templateEmail.html'));
	const email = SSR.render('htmlEmail', {
		title,
		text,
		footer
	});
	return email;
};*/
export const getHTMLEmailTemplate = (title = settings.name, text = 'Message', footer?: string) => {
	return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>${title}</title>
        </head>
        <body style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2>${title}</h2>
            <div>${text}</div>
            ${footer ? `<hr/><p style="font-size:12px;color:#999;">${footer}</p>` : ''}
        </body>
        </html>
    `;
};

function sendEmail(to: string, from: string, subject: string, msg: string, attachments: any[] = [], callback?: Function) {
    check([to, from, subject, msg], [String]);
    try {
        Email.send({
            to,
            from,
            subject,
            replyTo: settings.mail_no_reply,
            html: getHTMLEmailTemplate(subject, msg),
            attachments
        });
        return 'EMAIL OK';
    } catch (e) {
        throw e;
    }
}

Meteor.methods({
    sendEmail
});

Meteor.startup(() => {
    configureMailServer();
});