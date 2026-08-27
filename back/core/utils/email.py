from django.core.mail.backends.smtp import EmailBackend
from django.core.mail import EmailMessage
import threading
import traceback
import smtplib

class CustomEmailBackend(EmailBackend):
    def open(self):
        if self.connection:
            return False
        try:
            self.connection = smtplib.SMTP(self.host, self.port, local_hostname=self.host, timeout=self.timeout)
            if self.use_tls:
                self.connection.ehlo()
                self.connection.starttls()
                self.connection.ehlo()

            if self.username and self.password:
                self.connection.login(self.username, self.password)
            return True
        except Exception:
            if not self.fail_silently:
                raise
            return False

    def send_messages(self, email_messages):
        for email_message in email_messages:
            subject = email_message.subject
            body = email_message.body
            from_email = email_message.from_email
            recipient_list = email_message.recipients()
            threading.Thread(target=self._send_email, args=(subject, body, from_email, recipient_list)).start()

    def _send_email(self, subject, body, from_email, recipient_list):
        try:
            email_message = EmailMessage(subject, body, from_email, recipient_list)
            email_message.content_subtype = 'html'         
            super().send_messages([email_message])

        except Exception as e:
            traceback.print_exc()
