import { useEffect, useState } from 'react';
import { api } from './api/index.js';
import { useRoute, navigate } from './core/router.js';
import { session } from './core/store.js';
import Login from './screens/auth/Login.jsx';
import Home from './screens/member/Home.jsx';
import Profile from './screens/member/Profile.jsx';
import PlanScreen from './screens/member/Plan.jsx';
import Library from './screens/member/Library.jsx';
import Exercise from './screens/member/Exercise.jsx';
import Nutrition from './screens/member/Nutrition.jsx';
import Trainers from './screens/member/Trainers.jsx';
import TrainerPage from './screens/member/Trainer.jsx';
import Booking from './screens/member/Booking.jsx';
import Bookings from './screens/member/Bookings.jsx';
import Assistant from './screens/member/Assistant.jsx';
import Progress from './screens/member/Progress.jsx';
import SessionScreen from './screens/member/Session.jsx';
import Reviews from './screens/member/Reviews.jsx';
import Settings from './screens/member/Settings.jsx';
import ExportPlan from './screens/member/ExportPlan.jsx';
import StaffHome from './screens/staff/StaffHome.jsx';
import MembersScreen from './screens/staff/Members.jsx';
import SubscriptionsScreen from './screens/staff/Subscriptions.jsx';
import PaymentsScreen from './screens/staff/Payments.jsx';
import AttendanceScreen from './screens/staff/Attendance.jsx';
import ReportsScreen from './screens/staff/Reports.jsx';
import TrainersAdmin from './screens/staff/TrainersAdmin.jsx';

const MEMBER_ROUTES = {
  home: Home, profile: Profile, plan: PlanScreen, library: Library, exercise: Exercise,
  nutrition: Nutrition, trainers: Trainers, trainer: TrainerPage, booking: Booking,
  bookings: Bookings, assistant: Assistant, progress: Progress, session: SessionScreen,
  reviews: Reviews, settings: Settings, export: ExportPlan
};

const STAFF_ROUTES = {
  home: StaffHome, members: MembersScreen, subscriptions: SubscriptionsScreen,
  payments: PaymentsScreen, attendance: AttendanceScreen, reports: ReportsScreen,
  trainers: TrainersAdmin, bookings: Bookings, reviews: Reviews, settings: Settings
};

export default function App() {
  const [user, setUser] = useState(session.get());
  const route = useRoute();

  useEffect(() => {
    if (!user) return;
    api.me().then((u) => { if (!u) { session.clear(); setUser(null); } }).catch(() => {});
  }, [user]);

  if (!user) return <Login onLogin={(u) => setUser(u)} />;

  const map = user.role === 'member' ? MEMBER_ROUTES : STAFF_ROUTES;
  const Screen = map[route.path] || map.home;
  return <Screen user={user} route={route} onLogout={() => setUser(null)} />;
}
