// نفس الواجهة بالظبط، لكن بتحادث ASP.NET Core Web API
// كل method هنا بتحول لـ REST endpoint واحد (شوف docs/API-SPEC.md)
const wait = () => Promise.resolve();

export class HttpAdapter {
  constructor(baseUrl) {
    this.baseUrl = (baseUrl || '').replace(/\/$/, '');
    this.mode = 'http';
  }

  token() { return localStorage.getItem('smartgym.token'); }
  setToken(t) { t ? localStorage.setItem('smartgym.token', t) : localStorage.removeItem('smartgym.token'); }

  async request(method, path, body) {
    const res = await fetch(this.baseUrl + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token() ? { Authorization: 'Bearer ' + this.token() } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); msg = j.message || j.title || msg; } catch (e) {}
      throw new Error(msg);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  async login(email, password) {
    const r = await this.request('POST', '/api/auth/login', { email, password });
    this.setToken(r.token);
    return r.user;
  }
  async me() { return this.request('GET', '/api/auth/me'); }
  async logout() { this.setToken(null); return true; }
  async demoAccounts() { return this.request('GET', '/api/auth/demo-accounts'); }

  async getProfile() { return this.request('GET', '/api/me/profile'); }
  async updateProfile(patch) { return this.request('PUT', '/api/me/profile', patch); }
  async addMeasurement(m) { return this.request('POST', '/api/me/measurements', m); }
  async getPlan() { return this.request('GET', '/api/me/plan'); }
  async generatePlan() { return this.request('POST', '/api/me/plan/generate'); }

  async listExercises() { return this.request('GET', '/api/exercises'); }
  async listTrainers() { return this.request('GET', '/api/trainers'); }
  async listServices() { return this.request('GET', '/api/services'); }

  async listBookings() { return this.request('GET', '/api/bookings'); }
  async createBooking(p) { return this.request('POST', '/api/bookings', p); }
  async cancelBooking(id) { return this.request('POST', `/api/bookings/${id}/cancel`); }

  async logSession(p) { return this.request('POST', '/api/workouts', p); }
  async listSessions() { return this.request('GET', '/api/workouts'); }
  async listReviews() { return this.request('GET', '/api/reviews'); }
  async createReview(p) { return this.request('POST', '/api/reviews', p); }

  async trainerMembers() { return this.request('GET', '/api/trainer/members'); }
  async dashboard() { return this.request('GET', '/api/admin/dashboard'); }
  async listMembers() { return this.request('GET', '/api/members'); }
  async listSubscriptions() { return this.request('GET', '/api/subscriptions'); }
  async renewSubscription(memberId, plan) { return this.request('POST', '/api/subscriptions', { memberId, plan }); }
  async listPayments() { return this.request('GET', '/api/payments'); }
  async listAttendance() { return this.request('GET', '/api/attendance'); }
  async checkIn(memberId) { return this.request('POST', '/api/attendance', { memberId }); }
  async listTrainersAdmin() { return this.request('GET', '/api/admin/trainers'); }
  async addTrainer(payload) { return this.request('POST', '/api/admin/trainers', payload); }
  async deleteTrainer(id) { return this.request('DELETE', '/api/admin/trainers/' + id); }
  async deactivateTrainer(id) { return this.request('POST', '/api/admin/trainers/' + id + '/deactivate'); }

  async askAssistant(question, context) { return this.request('POST', '/api/assistant/ask', { question, context }); }
  async notifications() { return this.request('GET', '/api/me/notifications'); }
  async resetDemo() { return true; }
}
