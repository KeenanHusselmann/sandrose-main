import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CookiePolicyModalProps {
  children: React.ReactNode;
}

const CookiePolicyModal = ({ children }: CookiePolicyModalProps) => {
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
          <DialogTitle className="text-2xl font-semibold">Cookie Policy</DialogTitle>
          <DialogDescription>
            Last updated: {currentDate}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6 text-sm">
            <section>
              <h3 className="text-lg font-semibold mb-3">1. What Are Cookies</h3>
              <p className="mb-3">
                Cookies are small text files that are placed on your device when you visit our website. 
                They are widely used to make websites work more efficiently and to provide information 
                to website owners.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">2. How We Use Cookies</h3>
              <p className="mb-3">
                Sand Rose Luxury Guesthouse uses cookies to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Remember your preferences and settings</li>
                <li>Improve website performance and user experience</li>
                <li>Analyze website traffic and usage patterns</li>
                <li>Provide personalized content and recommendations</li>
                <li>Enable social media features</li>
                <li>Support our marketing efforts</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">3. Types of Cookies We Use</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">3.1 Essential Cookies</h4>
                  <p className="mb-2">
                    These cookies are necessary for the website to function properly. They enable basic 
                    features like page navigation and access to secure areas.
                  </p>
                  <p className="text-xs italic">Duration: Session cookies (deleted when you close your browser)</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.2 Performance Cookies</h4>
                  <p className="mb-2">
                    These cookies collect information about how visitors use our website, such as which 
                    pages are visited most often and if users receive error messages.
                  </p>
                  <p className="text-xs italic">Duration: Up to 2 years</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.3 Functionality Cookies</h4>
                  <p className="mb-2">
                    These cookies allow the website to remember choices you make and provide enhanced 
                    features and personal content.
                  </p>
                  <p className="text-xs italic">Duration: Up to 1 year</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.4 Marketing Cookies</h4>
                  <p className="mb-2">
                    These cookies are used to deliver advertisements more relevant to you and your interests. 
                    They may also be used to limit the number of times you see an advertisement.
                  </p>
                  <p className="text-xs italic">Duration: Up to 2 years</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">4. Third-Party Cookies</h3>
              <p className="mb-3">
                We may use third-party services that place cookies on your device. These include:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Google Analytics:</strong> For website analytics and performance monitoring</li>
                <li><strong>Social Media Platforms:</strong> For social sharing and integration features</li>
                <li><strong>Booking Systems:</strong> For reservation and payment processing</li>
                <li><strong>Customer Support:</strong> For live chat and support services</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">5. Managing Your Cookie Preferences</h3>
              <div className="space-y-3">
                <p>
                  You have several options to manage or disable cookies:
                </p>
                <div>
                  <h4 className="font-semibold mb-2">Browser Settings</h4>
                  <p className="mb-2">
                    Most browsers allow you to control cookies through their settings. You can typically:
                  </p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>View cookies stored on your device</li>
                    <li>Delete individual or all cookies</li>
                    <li>Block cookies from specific sites</li>
                    <li>Block all cookies</li>
                    <li>Set cookies to be deleted when you close your browser</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Cookie Consent Banner</h4>
                  <p>
                    When you first visit our website, you'll see a cookie consent banner where you can 
                    choose which types of cookies to accept.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">6. Browser-Specific Instructions</h3>
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold">Google Chrome</h4>
                  <p className="text-sm">Settings {`>`} Privacy and Security {`>`} Cookies and other site data</p>
                </div>
                <div>
                  <h4 className="font-semibold">Mozilla Firefox</h4>
                  <p className="text-sm">Options {`>`} Privacy & Security {`>`} Cookies and Site Data</p>
                </div>
                <div>
                  <h4 className="font-semibold">Safari</h4>
                  <p className="text-sm">Preferences {`>`} Privacy {`>`} Manage Website Data</p>
                </div>
                <div>
                  <h4 className="font-semibold">Microsoft Edge</h4>
                  <p className="text-sm">Settings {`>`} Cookies and site permissions {`>`} Cookies and site data</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">7. Impact of Disabling Cookies</h3>
              <p className="mb-3">
                Please note that disabling certain cookies may affect your experience on our website:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Some features may not work properly</li>
                <li>You may need to re-enter information repeatedly</li>
                <li>Personalized content may not be available</li>
                <li>Website performance may be reduced</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">8. Updates to This Policy</h3>
              <p>
                We may update this Cookie Policy from time to time to reflect changes in our practices 
                or applicable laws. The updated version will be indicated by an updated "Last updated" date.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">9. Contact Us</h3>
              <p>
                If you have any questions about our use of cookies, please contact us at:
              </p>
              <div className="mt-3 p-4 bg-muted rounded-lg">
                <p><strong>Sand Rose Luxury Guesthouse</strong></p>
                <p>Email: privacy@sandrose.com</p>
                <p>Phone: +264 61 123 456</p>
                <p>Address: Windhoek, Namibia</p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">10. Additional Resources</h3>
              <p className="mb-2">
                For more information about cookies and how to manage them:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>www.allaboutcookies.org</li>
                <li>www.youronlinechoices.eu (for EU residents)</li>
                <li>www.networkadvertising.org (for US residents)</li>
              </ul>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default CookiePolicyModal;
