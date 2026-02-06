import { useRoutes, Navigate } from "react-router-dom";
import { UserLayout } from "./components/Layout/UserLayout";


import AuthSwitch from "./page/AuthSwitch";
import Dashboard from "./page/Dashboard";
import SenderSelector from "./page/Sender";
import PhoneUpload from "./page/PhoneUpload";
import Contact from "./page/Contact";
import CampaignList from "./page/CampaignList";
import ConversationV2 from "./page/Conversation_v2";
import ConversationsLayout from "./page/ConversationsLayout";
import ConversationDetail from "./page/ConversationDetail";
import ConversationDefault from "./page/ConversationDefault";
import MessageStatusComponent from "./page/MessageStatus";
import MessageInbox from "./page/MessageInbox";
import Settings from "./page/Settings";
import NotFound from "./page/NotFound";
import MessageDetail from "./page/MessageDetail";
import MessageOutbox_v2_new from "./page/MessageOutbox_v2_new";
import ProspectsList from "./page/ProspectsList";
// import ProspectListDetail from "./page/ProspectListDetail";
import ProspectListDetailV2 from "./page/ProspectListDetailV2";
export default function useRouteElements() {
  return useRoutes([
    // Route riêng cho AuthSwitch - không có layout
    { 
      path: "/auth", element: <AuthSwitch />
    },
    // Routes có layout
    {
      path: "/",
      element: <UserLayout />,
      children: [
        { index: true, element: <Navigate to="/home" replace /> },
        { path: "home", element: <Dashboard /> },
        { path: "sender", element: <SenderSelector /> },
        { path: "upload", element: <PhoneUpload /> },
        { path: "contacts", element: <Contact /> },
        { path: "campaigns", element: <CampaignList /> },
        { path: "sms", element: <MessageStatusComponent /> },
        { path: "sms/:id", element: <MessageDetail /> },
        { path: "prospects/:id", element: <ProspectListDetailV2 /> },
        { path: "inbox", element: <MessageInbox /> },
        { path: "prospects", element: <ProspectsList /> },
        // Nested conversation routes
        { 
          path: "conversation", 
          element: <ConversationsLayout />,
          children: [
            { index: true, element: <ConversationDefault /> },
            { path: ":id", element: <ConversationDetail /> }
          ]
        },
        // Keep the old conversation route for compatibility
        { path: "conversation-old", element: <ConversationV2 /> },
        { path: "outbox", element: <MessageOutbox_v2_new /> },
        { path: "settings", element: <Settings /> },
      ],
    },
    { 
      path: "*", 
      element: (
          <NotFound />
      ) 
    },
  ]);
}
