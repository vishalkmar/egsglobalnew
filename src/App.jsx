import PublicSiteFrame from "./components/PublicSiteFrame";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { IS_APP } from "./lib/appMode";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Contact from "@/pages/Contact";


import InsuranceDummyTicket from "@/pages/InsuranceDummyTicket";
import MeetGreet from "@/pages/MeetGreet";
import AccommodationAssistant from "@/pages/AccommodationAssistant";

import EVisa from "@/pages/EVisa";
import StickerVisa from "../src/pages/StickerVisa";
import NotFound from "@/pages/not-found";

import PCCLegalization from "./pages/PCCLegalization";
import EmbassyAttention from "./pages/EmbassyAttention";
import TranslationLanguages from "./pages/TranslationLanguages";
import HrdStamping from "./pages/HRDStamping";
import AssistanceinSumission from "./pages/AssostanceInSummission";

import AdminLayout from "./AdminDashboard/AdminLayout";
import Dashboard from "./AdminDashboard/Pages/Dashboard";
import MEAAttestationAdmin from "./AdminDashboard/Pages/MEAAttestation";
import PCCLegalizationAdmin from "./AdminDashboard/Pages/PCCLegalization";
import TranslationAdmin from "./AdminDashboard/Pages/Translation";
import StickerVisaAdmin from "./AdminDashboard/Pages/StickerVisa";
import DummyTicketAdmin from "./AdminDashboard/Pages/DummyTicket";
import InsuranceAdmin from "./AdminDashboard/Pages/Insurance";
import HrdAttestationAdmin from "./AdminDashboard/Pages/HrdAttestation";
import AdminLogin from './AdminDashboard/Pages/AdminLogin'






// here are user routes

import UserDashboardLayout from './User/UserDashboardLayout';
import UserLoginPage from './User/pages/UserLoginPage'
import UserServicePage from './User/pages/UserServicePage';
import UserSubmissionTrackPage from './User/pages/UserSubmissionTrackPage';
import UserApplications from './User/pages/UserApplications';
import Profile from './User/pages/Profile';
import MeaAttestationForm from './forms/MeaAttestationForm';
import PccLegalizationForm from './forms/PccLegalizationForm';
import HrdAttestationForm from './forms/HrdAttestationForm';
import TranslationForm from './forms/TranslationForm';
import DummyTicketForm from './forms/DummyTicketForm';
import InsuranceForm from './forms/InsuranceForm';
import FloatingSiteWidgets from './components/FloatingSiteWidgets';
import CourierSystemAdmin from './AdminDashboard/Pages/CourierSystem';
import AdminSecurity from './AdminDashboard/Pages/Security';
import DocumentCourierSupport from './pages/DocumentCourierSupport';
import CourierStatusPage from './pages/CourierStatusPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import DeleteAccount, { DeleteAccountPanel } from './pages/DeleteAccount';

function Router() {
  const [location] = useLocation();
  // the installed app is for customers only: no admin pages inside it
  if (IS_APP && /^\/admin(\/|$)/i.test(location)) return <Redirect to="/" />;
  return (
    <Switch>
      <Route path="/" component={Home} />
    

      <Route path="/login">
        <Redirect to="/user/login" />
      </Route>
      <Route path="/user/login" component={UserLoginPage} />

      {/* Portal home shows services; each service route opens its application dialog */}
      <Route path="/user/dashboard">
        <UserDashboardLayout />
      </Route>

      <Route path="/user/mea-attestation">
        <UserDashboardLayout>
          <UserServicePage
            title="MEA Attestation"
            serviceType="mea"
            form={<MeaAttestationForm />}
          />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/pcc-legalization">
        <UserDashboardLayout>
          <UserServicePage
            title="PCC Legalization"
            serviceType="pcc"
            form={<PccLegalizationForm />}
          />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/hrd-attestation">
        <UserDashboardLayout>
          <UserServicePage
            title="HRD Attestation"
            serviceType="hrd"
            form={<HrdAttestationForm />}
          />
        </UserDashboardLayout>
      </Route>


      <Route path="/user/translation">
        <UserDashboardLayout>
          <UserServicePage
            title="Translation"
            serviceType="translation"
            form={<TranslationForm />}
          />
        </UserDashboardLayout>
      </Route>



      <Route path="/user/dummy-ticket">
        <UserDashboardLayout>
          <UserServicePage
            title="Dummy Ticket"
            serviceType="dummy_ticket"
            form={<DummyTicketForm />}
          />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/insurance">
        <UserDashboardLayout>
          <UserServicePage
            title="Insurance"
            serviceType="insurance"
            form={<InsuranceForm />}
          />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/track/:type/:id">
        {(params) => (
          <UserDashboardLayout>
            <UserSubmissionTrackPage params={params} />
          </UserDashboardLayout>
        )}
      </Route>


      <Route path="/user/applications">
        <UserDashboardLayout>
          <UserApplications />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/profile">
        <UserDashboardLayout>
          <Profile />
        </UserDashboardLayout>
      </Route>

      <Route path="/user/delete-account">
        <UserDashboardLayout>
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-slate-900 mb-4">Delete account</h1>
            <DeleteAccountPanel />
          </div>
        </UserDashboardLayout>
      </Route>


      <Route path="/admin">
        <Redirect to="/admin/login"/>
      </Route>
      
      <Route path="/admin/login" component={AdminLogin}/>

      <Route path="/admin/dashboard">
        <AdminLayout>
          <Dashboard />
        </AdminLayout>
      </Route>

      <Route path="/admin/mea-attestation">
        <AdminLayout>
          <MEAAttestationAdmin />
        </AdminLayout>
      </Route>

      <Route path="/admin/pcc-legalization">
        <AdminLayout>
          <PCCLegalizationAdmin />
        </AdminLayout>
      </Route>

      <Route path="/admin/translation">
        <AdminLayout>
          <TranslationAdmin />
        </AdminLayout>
      </Route>

      <Route path="/admin/sticker-visa">
        <AdminLayout>
          <StickerVisaAdmin />
        </AdminLayout>
      </Route>



      <Route path="/admin/dummy-ticket">
        <AdminLayout>
          <DummyTicketAdmin />
        </AdminLayout>
      </Route>

      <Route path="/admin/insurance">
        <AdminLayout>
          <InsuranceAdmin />
        </AdminLayout>
      </Route>

      <Route path="/admin/hrd-attestation">
        <AdminLayout>
          <HrdAttestationAdmin />
        </AdminLayout>
      </Route>


      <Route path="/admin/security">
        <AdminLayout>
          <AdminSecurity />
        </AdminLayout>
      </Route>

      <Route path="/admin/courier-system">
        <AdminLayout>
          <CourierSystemAdmin />
        </AdminLayout>
      </Route>

      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />

      <Route path="/PCC-Legalisation" component={PCCLegalization} />
      <Route path="/MEA-Attention" component={EmbassyAttention} />
      <Route path="/Translation-services" component={TranslationLanguages} />
      <Route path="/HRD-Attestation" component={HrdStamping} />
      <Route
        path="/Assistance-in-Sumission"
        component={AssistanceinSumission}
      />

      <Route path="/insurance-dummy-ticket" component={InsuranceDummyTicket} />
      <Route path="/document-courier-support" component={DocumentCourierSupport} />
      <Route path="/courier-status" component={CourierStatusPage} />
      <Route path="/meet-greet" component={MeetGreet} />
      <Route
        path="/accommodation-assistant"
        component={AccommodationAssistant}
      />
      <Route path="/visa/sticker-visa" component={StickerVisa} />
      <Route path="/visa/e-visa" component={EVisa} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/delete-account" component={DeleteAccount} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <FloatingSiteWidgets />
        <PublicSiteFrame><Router /></PublicSiteFrame>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
