import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TermsOfServiceModalProps {
  children: React.ReactNode;
}

const TermsOfServiceModal = ({ children }: TermsOfServiceModalProps) => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Terms of Service</DialogTitle>
          <DialogDescription>
            Last updated: {currentDate}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6 text-sm">
            <section>
              <h3 className="text-lg font-semibold mb-3">1. Acceptance of Terms</h3>
              <p>
                By accessing and using the Sand Rose Luxury Guesthouse website and services, you accept 
                and agree to be bound by the terms and provision of this agreement. If you do not agree 
                to abide by the above, please do not use this service.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">2. Reservation and Booking</h3>
              <div className="space-y-3">
                <p><strong>2.1 Booking Confirmation:</strong> All reservations are subject to availability and confirmation.</p>
                <p><strong>2.2 Payment:</strong> Full payment or a deposit may be required at the time of booking.</p>
                <p><strong>2.3 Rates:</strong> All rates are quoted in Namibian Dollars (NAD) and are subject to change without notice.</p>
                <p><strong>2.4 Special Requests:</strong> Special requests are subject to availability and cannot be guaranteed.</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">3. Check-in and Check-out</h3>
              <div className="space-y-3">
                <p><strong>3.1 Check-in:</strong> Standard check-in time is 3:00 PM. Early check-in is subject to availability.</p>
                <p><strong>3.2 Check-out:</strong> Standard check-out time is 11:00 AM. Late check-out may incur additional charges.</p>
                <p><strong>3.3 Identification:</strong> Valid photo identification is required at check-in.</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">4. Cancellation and Refund Policy</h3>
              <div className="space-y-3">
                <p><strong>4.1 Standard Cancellation:</strong> Cancellations must be made at least 48 hours prior to arrival.</p>
                <p><strong>4.2 Peak Season:</strong> Different cancellation policies may apply during peak seasons and special events.</p>
                <p><strong>4.3 No-show:</strong> No-show reservations will be charged the full amount.</p>
                <p><strong>4.4 Refunds:</strong> Refunds will be processed to the original payment method within 7-14 business days.</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">5. Guest Conduct and Responsibilities</h3>
              <div className="space-y-3">
                <p><strong>5.1 Respectful Behavior:</strong> Guests must conduct themselves respectfully towards staff and other guests.</p>
                <p><strong>5.2 Property Damage:</strong> Guests are responsible for any damage to guesthouse property.</p>
                <p><strong>5.3 Noise Policy:</strong> Quiet hours are observed from 10:00 PM to 7:00 AM.</p>
                <p><strong>5.4 Smoking:</strong> Sand Rose is a non-smoking property. Smoking is only permitted in designated outdoor areas.</p>
                <p><strong>5.5 Pets:</strong> Pets are not permitted unless prior arrangements have been made.</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">6. Liability and Insurance</h3>
              <div className="space-y-3">
                <p><strong>6.1 Limited Liability:</strong> Sand Rose's liability is limited to the cost of accommodation.</p>
                <p><strong>6.2 Personal Belongings:</strong> The guesthouse is not responsible for loss or damage to personal belongings.</p>
                <p><strong>6.3 Travel Insurance:</strong> Guests are advised to obtain appropriate travel insurance.</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">7. Force Majeure</h3>
              <p>
                Sand Rose shall not be liable for any failure to perform its obligations due to circumstances 
                beyond its reasonable control, including but not limited to natural disasters, government actions, 
                or other force majeure events.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">8. Privacy and Data Protection</h3>
              <p>
                Your privacy is important to us. Please review our Privacy Policy, which also governs your 
                use of our services, to understand our practices.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">9. Intellectual Property</h3>
              <p>
                All content on this website, including but not limited to text, graphics, logos, and images, 
                is the property of Sand Rose Luxury Guesthouse and is protected by copyright laws.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">10. Modifications to Terms</h3>
              <p>
                Sand Rose reserves the right to modify these terms at any time. Updated terms will be 
                posted on our website with a new "Last updated" date.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">11. Governing Law</h3>
              <p>
                These terms shall be governed by and construed in accordance with the laws of Namibia. 
                Any disputes shall be subject to the exclusive jurisdiction of Namibian courts.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">12. Contact Information</h3>
              <p>
                For questions regarding these Terms of Service, please contact us at:
              </p>
              <div className="mt-3 p-4 bg-muted rounded-lg">
                <p><strong>Sand Rose Luxury Guesthouse</strong></p>
                <p>Email: info@sandrose.com</p>
                <p>Phone: +264 61 123 456</p>
                <p>Address: Windhoek, Namibia</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">13. Severability</h3>
              <p>
                If any provision of these terms is found to be unenforceable, the remaining provisions 
                will remain in full force and effect.
              </p>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default TermsOfServiceModal;
