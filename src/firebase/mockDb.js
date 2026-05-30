// Mock DB Layer for Offline Demo Mode, backed by localStorage
const LS_KEYS = {
  USER: 'kalavasal_mock_user',
  CYCLES: 'kalavasal_mock_cycles',
  FAMILIES: 'kalavasal_mock_families',
  ENTRIES: 'kalavasal_mock_entries',
  ADVANCES: 'kalavasal_mock_advances',
};

// Seed initial data if localStorage is empty
const seedData = () => {
  if (!localStorage.getItem(LS_KEYS.USER)) {
    localStorage.setItem(LS_KEYS.USER, JSON.stringify({
      uid: 'demo-user-123',
      email: 'owner@brickfactory.com',
      name: 'Ramesh Kumar',
      factoryName: 'RedShield Brick Chamber',
      role: 'owner',
      createdAt: new Date().toISOString()
    }));
  }

  if (!localStorage.getItem(LS_KEYS.CYCLES)) {
    const cycleId = 'cycle-1';
    localStorage.setItem(LS_KEYS.CYCLES, JSON.stringify([
      {
        cycleId,
        ownerId: 'demo-user-123',
        name: 'May-June 2026',
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
        endDate: null,
        status: 'active',
        createdAt: new Date().toISOString()
      }
    ]));
  }

  if (!localStorage.getItem(LS_KEYS.FAMILIES)) {
    localStorage.setItem(LS_KEYS.FAMILIES, JSON.stringify([
      {
        familyId: 'fam-1',
        ownerId: 'demo-user-123',
        name: 'Muthu & Team',
        phone: '9876543210',
        address: 'West Street, Kilakarai',
        notes: 'Experienced brick makers, family of 4',
        createdAt: new Date().toISOString()
      },
      {
        familyId: 'fam-2',
        ownerId: 'demo-user-123',
        name: 'Raman Family',
        phone: '9988776655',
        address: 'Anna Nagar, Madurai',
        notes: 'Prefers weekly food advances',
        createdAt: new Date().toISOString()
      },
      {
        familyId: 'fam-3',
        ownerId: 'demo-user-123',
        name: 'Priya & Karuppu',
        phone: '9080706050',
        address: 'Sivagangai Village',
        notes: 'Consistent daily output',
        createdAt: new Date().toISOString()
      }
    ]));
  }

  if (!localStorage.getItem(LS_KEYS.ENTRIES)) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const dayBefore = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify([
      // Day before yesterday
      {
        entryId: 'e-1',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-1',
        familyName: 'Muthu & Team',
        date: dayBefore,
        brickCount: 1500,
        rate: 3.5,
        earned: 5250,
        notes: 'Sunny day, high output',
        createdAt: new Date().toISOString()
      },
      {
        entryId: 'e-2',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-2',
        familyName: 'Raman Family',
        date: dayBefore,
        brickCount: 1200,
        rate: 3.5,
        earned: 4200,
        notes: null,
        createdAt: new Date().toISOString()
      },
      // Yesterday
      {
        entryId: 'e-3',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-1',
        familyName: 'Muthu & Team',
        date: yesterday,
        brickCount: 1600,
        rate: 3.5,
        earned: 5600,
        notes: null,
        createdAt: new Date().toISOString()
      },
      {
        entryId: 'e-4',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-2',
        familyName: 'Raman Family',
        date: yesterday,
        brickCount: 1000,
        rate: 3.5,
        earned: 3500,
        notes: 'Half day work',
        createdAt: new Date().toISOString()
      },
      {
        entryId: 'e-5',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-3',
        familyName: 'Priya & Karuppu',
        date: yesterday,
        brickCount: 1400,
        rate: 3.5,
        earned: 4900,
        notes: null,
        createdAt: new Date().toISOString()
      },
      // Today
      {
        entryId: 'e-6',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-1',
        familyName: 'Muthu & Team',
        date: today,
        brickCount: 1800,
        rate: 3.5,
        earned: 6300,
        notes: 'Excellent teamwork',
        createdAt: new Date().toISOString()
      },
      {
        entryId: 'e-7',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-3',
        familyName: 'Priya & Karuppu',
        date: today,
        brickCount: 1300,
        rate: 3.5,
        earned: 4550,
        notes: null,
        createdAt: new Date().toISOString()
      }
    ]));
  }

  if (!localStorage.getItem(LS_KEYS.ADVANCES)) {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    localStorage.setItem(LS_KEYS.ADVANCES, JSON.stringify([
      {
        advanceId: 'adv-1',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-1',
        familyName: 'Muthu & Team',
        date: weekAgo,
        amount: 5000,
        category: 'advance',
        notes: 'Initial joining advance',
        createdAt: new Date().toISOString()
      },
      {
        advanceId: 'adv-2',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-2',
        familyName: 'Raman Family',
        date: yesterday,
        amount: 1500,
        category: 'food',
        notes: 'Weekly groceries expense',
        createdAt: new Date().toISOString()
      },
      {
        advanceId: 'adv-3',
        ownerId: 'demo-user-123',
        cycleId: 'cycle-1',
        familyId: 'fam-3',
        familyName: 'Priya & Karuppu',
        date: yesterday,
        amount: 800,
        category: 'medical',
        notes: 'Fever checkup clinic',
        createdAt: new Date().toISOString()
      }
    ]));
  }
};

// Run seed immediately
seedData();

// Listener storage for emulation
const listeners = {
  auth: [],
  cycles: [],
  families: [],
  entries: [],
  advances: [],
};

const notify = (key) => {
  const data = JSON.parse(localStorage.getItem(LS_KEYS[key.toUpperCase()]));
  listeners[key].forEach(callback => callback(data));
};

export const mockAuth = {
  onAuthStateChanged: (callback) => {
    listeners.auth.push(callback);
    // Send initial value
    const user = JSON.parse(localStorage.getItem(LS_KEYS.USER));
    callback(user);
    return () => {
      listeners.auth = listeners.auth.filter(cb => cb !== callback);
    };
  },
  signIn: async (email) => {
    // Basic verification, anything works for demo
    const user = {
      uid: 'demo-user-123',
      email,
      name: localStorage.getItem('demo_owner_name') || 'Ramesh Kumar',
      factoryName: localStorage.getItem('demo_factory_name') || 'RedShield Brick Chamber',
      role: 'owner',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(LS_KEYS.USER, JSON.stringify(user));
    notify('auth');
    return user;
  },
  signUp: async (email, name, factoryName) => {
    const user = {
      uid: 'demo-user-123',
      email,
      name,
      factoryName,
      role: 'owner',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(LS_KEYS.USER, JSON.stringify(user));
    notify('auth');
    return user;
  },
  signOut: async () => {
    localStorage.removeItem(LS_KEYS.USER);
    listeners.auth.forEach(callback => callback(null));
  },
  updateProfile: async (name, factoryName) => {
    const user = JSON.parse(localStorage.getItem(LS_KEYS.USER));
    if (user) {
      user.name = name;
      user.factoryName = factoryName;
      localStorage.setItem(LS_KEYS.USER, JSON.stringify(user));
      notify('auth');
    }
  }
};

export const mockDb = {
  // CYCLES
  subscribeCycles: (callback) => {
    listeners.cycles.push(callback);
    const data = JSON.parse(localStorage.getItem(LS_KEYS.CYCLES)) || [];
    callback(data);
    return () => {
      listeners.cycles = listeners.cycles.filter(cb => cb !== callback);
    };
  },
  createCycle: async (name, startDate) => {
    const cycles = JSON.parse(localStorage.getItem(LS_KEYS.CYCLES)) || [];
    // Mark previous active cycles as completed
    const updatedCycles = cycles.map(c => c.status === 'active' ? { ...c, status: 'completed', endDate: new Date().toISOString() } : c);
    
    const newCycle = {
      cycleId: 'cycle-' + Date.now(),
      ownerId: 'demo-user-123',
      name,
      startDate: new Date(startDate).toISOString(),
      endDate: null,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    updatedCycles.push(newCycle);
    localStorage.setItem(LS_KEYS.CYCLES, JSON.stringify(updatedCycles));
    notify('cycles');
    return newCycle;
  },
  endCycle: async (cycleId) => {
    const cycles = JSON.parse(localStorage.getItem(LS_KEYS.CYCLES)) || [];
    const updatedCycles = cycles.map(c => 
      c.cycleId === cycleId 
        ? { ...c, status: 'completed', endDate: new Date().toISOString() } 
        : c
    );
    localStorage.setItem(LS_KEYS.CYCLES, JSON.stringify(updatedCycles));
    notify('cycles');
  },

  // FAMILIES
  subscribeFamilies: (callback) => {
    listeners.families.push(callback);
    const data = JSON.parse(localStorage.getItem(LS_KEYS.FAMILIES)) || [];
    callback(data);
    return () => {
      listeners.families = listeners.families.filter(cb => cb !== callback);
    };
  },
  addFamily: async (name, phone, address, notes) => {
    const families = JSON.parse(localStorage.getItem(LS_KEYS.FAMILIES)) || [];
    const newFamily = {
      familyId: 'fam-' + Date.now(),
      ownerId: 'demo-user-123',
      name,
      phone: phone || null,
      address: address || null,
      notes: notes || null,
      createdAt: new Date().toISOString()
    };
    families.push(newFamily);
    localStorage.setItem(LS_KEYS.FAMILIES, JSON.stringify(families));
    notify('families');
    return newFamily;
  },
  updateFamily: async (familyId, name, phone, address, notes) => {
    const families = JSON.parse(localStorage.getItem(LS_KEYS.FAMILIES)) || [];
    const updated = families.map(f => 
      f.familyId === familyId 
        ? { ...f, name, phone: phone || null, address: address || null, notes: notes || null } 
        : f
    );
    localStorage.setItem(LS_KEYS.FAMILIES, JSON.stringify(updated));
    notify('families');
    
    // Also update denormalized familyName in brickEntries and advances
    const entries = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    const updatedEntries = entries.map(e => e.familyId === familyId ? { ...e, familyName: name } : e);
    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(updatedEntries));
    notify('entries');

    const advances = JSON.parse(localStorage.getItem(LS_KEYS.ADVANCES)) || [];
    const updatedAdvances = advances.map(a => a.familyId === familyId ? { ...a, familyName: name } : a);
    localStorage.setItem(LS_KEYS.ADVANCES, JSON.stringify(updatedAdvances));
    notify('advances');
  },
  deleteFamily: async (familyId) => {
    const families = JSON.parse(localStorage.getItem(LS_KEYS.FAMILIES)) || [];
    const updated = families.filter(f => f.familyId !== familyId);
    localStorage.setItem(LS_KEYS.FAMILIES, JSON.stringify(updated));
    notify('families');

    // Cascade delete entries and advances in mock
    const entries = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(entries.filter(e => e.familyId !== familyId)));
    notify('entries');

    const advances = JSON.parse(localStorage.getItem(LS_KEYS.ADVANCES)) || [];
    localStorage.setItem(LS_KEYS.ADVANCES, JSON.stringify(advances.filter(a => a.familyId !== familyId)));
    notify('advances');
  },

  // BRICK ENTRIES
  subscribeEntries: (callback) => {
    listeners.entries.push(callback);
    const data = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    callback(data);
    return () => {
      listeners.entries = listeners.entries.filter(cb => cb !== callback);
    };
  },
  saveBrickEntry: async (cycleId, familyId, familyName, date, brickCount, rate, notes) => {
    const entries = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    
    // Prevent duplicate: same family + same date (YYYY-MM-DD)
    const existingIndex = entries.findIndex(e => e.familyId === familyId && e.date === date && e.cycleId === cycleId);
    
    const entryData = {
      ownerId: 'demo-user-123',
      cycleId,
      familyId,
      familyName,
      date,
      brickCount: Number(brickCount),
      rate: Number(rate),
      earned: Number(brickCount) * Number(rate),
      notes: notes || null,
      updatedAt: new Date().toISOString()
    };

    if (existingIndex > -1) {
      entries[existingIndex] = {
        ...entries[existingIndex],
        ...entryData
      };
    } else {
      entryData.entryId = 'e-' + Date.now() + Math.random().toString(36).substr(2, 4);
      entryData.createdAt = new Date().toISOString();
      entries.push(entryData);
    }

    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(entries));
    notify('entries');
  },
  saveQuickEntries: async (cycleId, date, entriesList) => {
    // entriesList: [{ familyId, familyName, brickCount, rate, notes }]
    const entries = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    
    for (const item of entriesList) {
      if (item.brickCount === '' || item.brickCount === null || isNaN(Number(item.brickCount)) || Number(item.brickCount) <= 0) continue;
      
      const existingIndex = entries.findIndex(e => e.familyId === item.familyId && e.date === date && e.cycleId === cycleId);
      
      const entryData = {
        ownerId: 'demo-user-123',
        cycleId,
        familyId: item.familyId,
        familyName: item.familyName,
        date,
        brickCount: Number(item.brickCount),
        rate: Number(item.rate),
        earned: Number(item.brickCount) * Number(item.rate),
        notes: item.notes || null,
        updatedAt: new Date().toISOString()
      };

      if (existingIndex > -1) {
        entries[existingIndex] = {
          ...entries[existingIndex],
          ...entryData
        };
      } else {
        entryData.entryId = 'e-' + Date.now() + Math.random().toString(36).substr(2, 4);
        entryData.createdAt = new Date().toISOString();
        entries.push(entryData);
      }
    }

    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(entries));
    notify('entries');
  },
  deleteBrickEntry: async (entryId) => {
    const entries = JSON.parse(localStorage.getItem(LS_KEYS.ENTRIES)) || [];
    const updated = entries.filter(e => e.entryId !== entryId);
    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(updated));
    notify('entries');
  },

  // ADVANCES
  subscribeAdvances: (callback) => {
    listeners.advances.push(callback);
    const data = JSON.parse(localStorage.getItem(LS_KEYS.ADVANCES)) || [];
    callback(data);
    return () => {
      listeners.advances = listeners.advances.filter(cb => cb !== callback);
    };
  },
  addAdvance: async (cycleId, familyId, familyName, date, amount, category, notes) => {
    const advances = JSON.parse(localStorage.getItem(LS_KEYS.ADVANCES)) || [];
    const newAdvance = {
      advanceId: 'adv-' + Date.now(),
      ownerId: 'demo-user-123',
      cycleId,
      familyId,
      familyName,
      date,
      amount: Number(amount),
      category,
      notes: notes || null,
      createdAt: new Date().toISOString()
    };
    advances.push(newAdvance);
    localStorage.setItem(LS_KEYS.ADVANCES, JSON.stringify(advances));
    notify('advances');
    return newAdvance;
  },
  deleteAdvance: async (advanceId) => {
    const advances = JSON.parse(localStorage.getItem(LS_KEYS.ADVANCES)) || [];
    const updated = advances.filter(a => a.advanceId !== advanceId);
    localStorage.setItem(LS_KEYS.ADVANCES, JSON.stringify(updated));
    notify('advances');
  }
};
