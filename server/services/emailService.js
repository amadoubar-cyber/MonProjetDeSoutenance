const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    // Configuration pour Gmail (vous pouvez changer pour d'autres fournisseurs)
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'votre-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'votre-mot-de-passe-app' // Utilisez un mot de passe d'application
      }
    });

    // Vérifier la connexion
    this.transporter.verify((error, success) => {
      if (error) {
        console.log('❌ Erreur de configuration email:', error.message);
        console.log('📧 Pour utiliser l\'envoi d\'email, configurez les variables d\'environnement:');
        console.log('   EMAIL_USER=votre-email@gmail.com');
        console.log('   EMAIL_PASS=votre-mot-de-passe-app');
      } else {
        console.log('✅ Service email configuré avec succès');
      }
    });
  }

  async sendPasswordResetEmail(email, resetToken) {
    try {
      const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
      
      const mailOptions = {
        from: process.env.EMAIL_USER || 'noreply@votre-app.com',
        to: email,
        subject: 'Réinitialisation de votre mot de passe',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
              <h2 style="color: #333; margin: 0;">Réinitialisation de mot de passe</h2>
            </div>
            <div style="padding: 30px 20px;">
              <p style="color: #555; font-size: 16px; line-height: 1.6;">
                Bonjour,
              </p>
              <p style="color: #555; font-size: 16px; line-height: 1.6;">
                Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" 
                   style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                  Réinitialiser mon mot de passe
                </a>
              </div>
              <p style="color: #888; font-size: 14px; line-height: 1.6;">
                Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                <a href="${resetUrl}" style="color: #007bff;">${resetUrl}</a>
              </p>
              <p style="color: #888; font-size: 14px; line-height: 1.6;">
                Ce lien est valide pendant 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
              </p>
            </div>
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
              <p style="color: #888; font-size: 12px; margin: 0;">
                © 2024 Votre Application. Tous droits réservés.
              </p>
            </div>
          </div>
        `
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email envoyé avec succès:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de l\'email:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Méthode de test pour vérifier la configuration
  async testEmail() {
    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'test@example.com',
        to: process.env.EMAIL_USER || 'test@example.com',
        subject: 'Test d\'envoi d\'email',
        text: 'Ceci est un email de test pour vérifier la configuration.'
      });
      console.log('✅ Email de test envoyé avec succès');
      return true;
    } catch (error) {
      console.error('❌ Erreur lors du test d\'email:', error.message);
      return false;
    }
  }
}

module.exports = new EmailService();
