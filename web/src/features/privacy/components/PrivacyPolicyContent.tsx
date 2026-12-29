import "./PrivacyPolicyContent.css";

export function PrivacyPolicyContent() {
  return (
    <div className="privacy-content">
      <h1>Privacy Policy</h1>

      <p>Last updated: 29 December 2026</p>

      <p>
        This policy explains what personal information Eventful collects when
        you use the Eventful app and website, how we use it, who we share it
        with and the choices you have. Eventful is run by Chris Sharp and
        Harriet Parsons (&quot;we&quot;, &quot;us&quot;), who are the data
        controller for your information. You can contact us at{" "}
        <a href="mailto:help@eventfulapp.com">help@eventfulapp.com</a>.
      </p>

      <h3>Information you give us</h3>

      <ul>
        <li>
          <strong>Account details:</strong> your email address, first and last
          name, username and password. If you sign in with Google or Apple, we
          receive your name and email address from them.
        </li>
        <li>
          <strong>Profile photo:</strong> if you choose to add one.
        </li>
        <li>
          <strong>Events:</strong> the details you add to your events, such as
          names, dates, themes, addresses and directions, budgets and spending,
          food, drink, decor and outfit lists, to-do and shopping lists,
          itineraries, music and notes.
        </li>
        <li>
          <strong>Guests:</strong> the people you invite, including the names of
          guests you add manually who don&apos;t use Eventful, and RSVP
          responses.
        </li>
        <li>
          <strong>Link RSVPs:</strong> if you reply to an invite through a web
          link, the name you enter and, if you choose to give it, your email
          address.
        </li>
        <li>
          <strong>Photo booth photos:</strong> photos taken with the photo
          booth, along with the text, layouts and backgrounds you customise.
        </li>
        <li>
          <strong>Feedback:</strong> anything you send us through the feedback
          form or by email.
        </li>
      </ul>

      <h3>Information we collect automatically</h3>

      <ul>
        <li>
          <strong>Usage information:</strong> which features you use and when,
          collected through Google Analytics for Firebase and, on the website,
          Vercel Analytics.
        </li>
        <li>
          <strong>Device and diagnostic information:</strong> your device model,
          operating system and app version, crash reports and error logs,
          collected through Firebase Crashlytics and Sentry.
        </li>
        <li>
          <strong>Notification tokens:</strong> if you turn on push
          notifications, an identifier that lets us send notifications to your
          device.
        </li>
        <li>
          <strong>Security checks:</strong> Firebase App Check and Google
          reCAPTCHA verify that requests come from the genuine app or a real
          person, to protect against abuse.
        </li>
      </ul>

      <h3>Device permissions</h3>

      <p>
        The app only asks for permissions when a feature needs them, and you can
        change them at any time in your device settings:
      </p>

      <ul>
        <li>
          <strong>Camera:</strong> to take photo booth and profile photos.
        </li>
        <li>
          <strong>Photos:</strong> to choose photos to upload and to save photo
          booth photos to your device.
        </li>
        <li>
          <strong>Notifications:</strong> to tell you about invites, RSVPs and
          reminders.
        </li>
      </ul>

      <h3>Payments</h3>

      <p>
        Subscriptions are bought through the Apple App Store or Google Play,
        which handle your payment details. We never see or store your card
        details. RevenueCat manages subscriptions for us and receives your
        account identifier, purchase history and subscription status.
      </p>

      <h3>How we use your information</h3>

      <ul>
        <li>
          To provide Eventful: running your account, saving your events, sending
          invites and RSVPs, and storing and sharing photo booth photos. We do
          this to perform our contract with you.
        </li>
        <li>
          To let other people find and connect with you: your name, username and
          profile photo can be searched for and seen by other Eventful users.
        </li>
        <li>
          To send you account and service messages, such as password resets,
          email verification, invites and RSVP updates.
        </li>
        <li>
          To send you event tips, summaries and product news by email, if
          you&apos;ve chosen to receive them. You can turn this off at any time
          in Settings or by using the unsubscribe link in any email.
        </li>
        <li>
          To keep Eventful secure, prevent abuse and fix problems, and to
          understand how it&apos;s used so we can improve it. We do this because
          we have a legitimate interest in running a safe and reliable service.
        </li>
        <li>To process subscriptions and meet our legal obligations.</li>
      </ul>

      <p>
        We don&apos;t sell your personal information and we don&apos;t use it
        for personalised advertising.
      </p>

      <h3>What other people can see</h3>

      <ul>
        <li>
          <strong>Other users</strong> can see your name, username, profile
          photo, and how many followers and following you have.
        </li>
        <li>
          <strong>Hosts</strong> can see whether you&apos;ve accepted, declined
          or said maybe to their invites. <strong>Guests</strong> of an event
          can see its details, the host, and the other guests and their
          responses.
        </li>
        <li>
          <strong>Invite links:</strong> if a host turns on link invites, anyone
          with the link can see the event&apos;s name, date, time and location,
          and the names of people who replied through the link.
        </li>
        <li>
          <strong>Gallery links:</strong> anyone with a photo booth gallery link
          can view and download the photos in that gallery.
        </li>
      </ul>

      <h3>Service providers</h3>

      <p>
        We use trusted providers to run Eventful. They process your information
        only on our instructions and only for the purposes below:
      </p>

      <ul>
        <li>
          <strong>Google Firebase and Google Cloud</strong>: accounts, database,
          file storage, backend services, analytics, crash reporting and App
          Check.
        </li>
        <li>
          <strong>Google Places</strong>: address and venue search when you add
          a location.
        </li>
        <li>
          <strong>Google reCAPTCHA</strong>: spam protection on the website.
        </li>
        <li>
          <strong>Google Sign-In and Sign in with Apple</strong>: if you choose
          to sign in with them.
        </li>
        <li>
          <strong>Algolia</strong>: searching for other users by name and
          username.
        </li>
        <li>
          <strong>Mailjet</strong>: sending account and marketing emails.
        </li>
        <li>
          <strong>RevenueCat, Apple and Google</strong>: subscriptions and
          payments.
        </li>
        <li>
          <strong>Expo</strong>: delivering push notifications.
        </li>
        <li>
          <strong>Sentry</strong>: error and performance monitoring.
        </li>
        <li>
          <strong>Vercel</strong>: hosting the website and measuring its usage.
        </li>
      </ul>

      <h3>Where your information is stored</h3>

      <p>
        Your account and event data are stored on Google Cloud servers in
        Europe. Some of our providers process data in other countries, including
        the United States. Where that happens, we rely on safeguards approved
        under UK and EU data protection law, such as the UK International Data
        Transfer Addendum and Standard Contractual Clauses.
      </p>

      <h3>How long we keep it</h3>

      <p>
        We keep your information for as long as you have an account. You can
        delete your account at any time in Settings, which deletes your profile
        and the content you&apos;ve created. Database backups are kept for up to
        seven days before being overwritten. Some information may be kept for
        longer where we&apos;re required to by law, for example purchase
        records.
      </p>

      <h3>Your rights</h3>

      <p>Under UK and EU data protection law, you have the right to:</p>

      <ul>
        <li>access the personal information we hold about you;</li>
        <li>have it corrected if it&apos;s wrong;</li>
        <li>have it deleted;</li>
        <li>object to or restrict how we use it;</li>
        <li>receive a copy of it in a portable format;</li>
        <li>withdraw your consent at any time, where we rely on it.</li>
      </ul>

      <p>
        To use any of these rights, email us at{" "}
        <a href="mailto:help@eventfulapp.com">help@eventfulapp.com</a>.
      </p>

      <p>
        If you&apos;re unhappy with how we&apos;ve handled your information, you
        can complain to the Information Commissioner&apos;s Office at{" "}
        <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">
          ico.org.uk
        </a>
        , or to the data protection authority where you live.
      </p>

      <h3>Cookies</h3>

      <p>
        The website only uses the cookies and similar technologies it needs to
        work:
      </p>

      <ul>
        <li>
          <strong>Language:</strong> remembers the language you&apos;ve chosen.
        </li>
        <li>
          <strong>Sign-in:</strong> Firebase keeps you signed in to your
          account.
        </li>
        <li>
          <strong>Spam protection:</strong> Google reCAPTCHA protects forms from
          abuse.
        </li>
      </ul>

      <p>
        Vercel Analytics measures page visits without using cookies. The app
        doesn&apos;t use cookies.
      </p>

      <h3>Children</h3>

      <p>
        Eventful isn&apos;t intended for anyone under 13, and we don&apos;t
        knowingly collect information from children under 13. If you believe a
        child has given us their information, contact us and we&apos;ll delete
        it.
      </p>

      <h3>Security</h3>

      <p>
        We protect your information with encryption in transit, access controls
        and security rules that limit who can read your data. No system is
        completely secure, but we work to keep your information safe and will
        tell you if a breach affects you where the law requires it.
      </p>

      <h3>Links to other sites</h3>

      <p>
        Eventful may link to other websites, such as Amazon for shopping ideas.
        We&apos;re not responsible for their privacy practices, so please read
        their policies.
      </p>

      <h3>Changes to this policy</h3>

      <p>
        We may update this policy from time to time. We&apos;ll change the
        &quot;Last updated&quot; date above, and if the changes are significant
        we&apos;ll let you know in the app or by email.
      </p>

      <h3>Contact us</h3>

      <p>
        If you have any questions about this policy or your information, email
        us at <a href="mailto:help@eventfulapp.com">help@eventfulapp.com</a>.
      </p>
    </div>
  );
}
