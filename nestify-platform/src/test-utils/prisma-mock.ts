// Minimal in-memory Prisma mock for tests
let idCounter = 1;
function nextId() { return `mock-${idCounter++}`; }

const db = {
  users: [] as any[],
  referrals: [] as any[],
  documents: [] as any[],
  verificationRequests: [] as any[],
  securityEvents: [] as any[],
};

const prismaMock = {
  user: {
    async findUnique({ where }: any) {
      if (where.email) return db.users.find(u => u.email === where.email) || null;
      if (where.phone) return db.users.find(u => u.phone === where.phone) || null;
      if (where.id) return db.users.find(u => u.id === where.id) || null;
      if (where.referralCode) return db.users.find(u => u.referralCode === where.referralCode) || null;
      return null;
    },
    async findFirst({ where }: any) {
      if (!where) return null;
      if (where.email && where.email.contains) return db.users.find(u => u.email.includes(where.email.contains)) || null;
      if (where.passwordResetToken) return db.users.find(u => u.passwordResetToken === where.passwordResetToken) || null;
      if (where.verificationToken) return db.users.find(u => u.verificationToken === where.verificationToken) || null;
      return null;
    },
    async create({ data, select }: any) {
      const newUser = { id: nextId(), referralCode: `RC-${Math.random().toString(36).slice(2,8)}`, createdAt: new Date(), ...data };
      db.users.push(newUser);
      if (select) {
        const picked: any = {};
        Object.keys(select).forEach(k => { if (select[k]) picked[k] = newUser[k]; });
        return picked;
      }
      return newUser;
    },
    async deleteMany({ where }: any) {
      if (where && where.email && where.email.contains) {
        const before = db.users.length;
        db.users = db.users.filter(u => !u.email.includes(where.email.contains));
        return { count: before - db.users.length };
      }
      return { count: 0 };
    },
    async update({ where, data }: any) {
      const user = db.users.find(u => u.id === where.id);
      if (!user) throw new Error('User not found');
      Object.assign(user, data);
      return user;
    }
  },
  referral: {
    async create({ data }: any) {
      const rec = { id: nextId(), ...data };
      db.referrals.push(rec);
      return rec;
    },
    async deleteMany({ where }: any) {
      const before = db.referrals.length;
      db.referrals = db.referrals.filter(r => {
        if (where && where.referredUser && where.referredUser.email && where.referredUser.email.contains) {
          return !db.users.find(u => u.id === r.referredUserId && u.email.includes(where.referredUser.email.contains));
        }
        return true;
      });
      return { count: before - db.referrals.length };
    },
    async findFirst({ where }: any) {
      return db.referrals.find(r => r.referrerId === where.referrerId && r.referredUserId === where.referredUserId) || null;
    }
  },
  document: {
    async create({ data }: any) {
      const rec = { id: nextId(), ...data };
      db.documents.push(rec);
      return rec;
    }
  },
  verificationRequest: {
    async create({ data }: any) {
      const rec = { id: nextId(), ...data };
      db.verificationRequests.push(rec);
      return rec;
    }
  },
  securityEvent: {
    async create({ data }: any) {
      const rec = { id: nextId(), ...data };
      db.securityEvents.push(rec);
      return rec;
    },
    async count({ where }: any) {
      return db.securityEvents.filter(e => e.userId === where.userId && e.eventType === where.eventType && e.createdAt >= where.createdAt.gte).length;
    }
  },
  async $transaction(cb: any) {
    // Provide tx object with same methods
    const tx = prismaMock;
    return cb(tx);
  }
};
function resetPrismaMock() {
  idCounter = 1;
  db.users = [];
  db.referrals = [];
  db.documents = [];
  db.verificationRequests = [];
  db.securityEvents = [];
}

export { resetPrismaMock };
export default prismaMock;
