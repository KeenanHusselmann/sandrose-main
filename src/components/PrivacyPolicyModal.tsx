import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PrivacyPolicyModalProps {
  children: React.ReactNode;
}

const PrivacyPolicyModal = ({ children }: PrivacyPolicyModalProps) => {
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
          <DialogTitle className="text-2xl font-semibold">Privacy Policy</DialogTitle>
          <DialogDescription>
            Last updated: {currentDate}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6 text-sm">
            <section>
              <h3 className="text-lg font-semibold mb-3">1. Information We Collect</h3>
              <p className="mb-3">
                At Sand Rose Luxury Guesthouse, we collect information you provide directly to us, such as when you:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Make a reservation through our website or by phone</li>
                <li>Create an account on our website</li>
                <li>Subscribe to our newsletter</li>
                <li>Contact us for customer service</li>
                <li>Participate in surveys or promotional activities</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">2. How We Use Your Information</h3>
              <p className="mb-3">
                We use the information we collect to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Process and manage your reservations</li>
                <li>Provide customer service and support</li>
                <li>Send you confirmation emails and important updates</li>
                <li>Improve our services and website functionality</li>
                <li>Send marketing communications (with your consent)</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">3. Information Sharing</h3>
              <p className="mb-3">
                We do not sell, trade, or otherwise transfer your personal information to third parties except:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>With your explicit consent</li>
                <li>To trusted service providers who assist in operating our website</li>
                <li>When required by law or to protect our rights</li>
                <li>In connection with a business transfer or merger</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">4. Data Security</h3>
              <p>
                We implement appropriate security measures to protect your personal information against 
                unauthorized access, alteration, disclosure, or destruction. However, no method of 
                transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">5. Cookies and Tracking</h3>
              <p className="mb-3">
                Our website uses cookies to enhance your browsing experience. You can choose to 
                accept or decline cookies through your browser settings.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">6. Your Rights</h3>
              <p className="mb-3">
                You have the right to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Access your personal information</li>
                <li>Correct inaccurate information</li>
                <li>Request deletion of your information</li>
                <li>Opt-out of marketing communications</li>
                <li>File a complaint with relevant authorities</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">7. International Transfers</h3>
              <p>
                Your information may be transferred to and processed in countries other than Namibia. 
                We ensure appropriate safeguards are in place for such transfers.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">8. Retention Period</h3>
              <p>
                We retain your personal information for as long as necessary to fulfill the purposes 
                outlined in this policy, unless a longer retention period is required by law.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">9. Children's Privacy</h3>
              <p>
                Our services are not directed to children under 16. We do not knowingly collect 
                personal information from children under 16.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">10. Changes to This Policy</h3>
              <p>
                We may update this Privacy Policy from time to time. The updated version will be 
                indicated by an updated "Last updated" date and will be effective when accessible.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">11. Contact Information</h3>
              <p>
                If you have any questions about this Privacy Policy, please contact us at:
              </p>
              <div className="mt-3 p-4 bg-muted rounded-lg">
                <p><strong>Sand Rose Luxury Guesthouse</strong></p>
                <p>Email: privacy@sandrose.com</p>
                <p>Phone: +264 61 123 456</p>
                <p>Address: Windhoek, Namibia</p>
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PrivacyPolicyModal;
