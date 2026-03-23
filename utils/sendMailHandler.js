let nodemailer = require('nodemailer');
// Looking to send emails in production? Check out our Email API/SMTP product!
var transport = nodemailer.createTransport({
    host: 'sandbox.smtp.mailtrap.io',
    port: 2525,
    auth: {
        user: 'a02fdeac748032',
        pass: '714c3be7128a8f',
    },
});
module.exports = {
    sendMail: async function (to, url) {
        await transporter.sendMail({
            from: '"admin@" <admin@nnptud.com>',
            to: to,
            subject: 'mail reset passwrod',
            text: 'lick vo day de doi passs', // Plain-text version of the message
            html: 'lick vo <a href=' + url + '>day</a> de doi passs', // HTML version of the message
        });
    },

    sendPasswordMail: async function (to, username, password) {
        await transporter.sendMail({
            from: '"admin@" <admin@nnptud.com>',
            to: to,
            subject: 'Tài khoản của bạn đã được tạo',
            text: 'Username: ' + username + ' - Password: ' + password,
            html:
                '<p><b>Username:</b> ' +
                username +
                '</p><p><b>Password:</b> ' +
                password +
                '</p>',
        });
    },
};
