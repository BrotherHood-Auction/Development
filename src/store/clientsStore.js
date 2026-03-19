const CLIENTS_KEY = 'brotherhood_clients';

export const INDIA_CITIES = [
  { city: 'Mumbai',          coords: [72.8777, 19.0760], state: 'Maharashtra' },
  { city: 'Delhi',           coords: [77.1025, 28.7041], state: 'Delhi' },
  { city: 'Bengaluru',       coords: [77.5946, 12.9716], state: 'Karnataka' },
  { city: 'Chennai',         coords: [80.2707, 13.0827], state: 'Tamil Nadu' },
  { city: 'Hyderabad',       coords: [78.4867, 17.3850], state: 'Telangana' },
  { city: 'Kolkata',         coords: [88.3639, 22.5726], state: 'West Bengal' },
  { city: 'Pune',            coords: [73.8567, 18.5204], state: 'Maharashtra' },
  { city: 'Ahmedabad',       coords: [72.5714, 23.0225], state: 'Gujarat' },
  { city: 'Jaipur',          coords: [75.7873, 26.9124], state: 'Rajasthan' },
  { city: 'Kochi',           coords: [76.2673,  9.9312], state: 'Kerala' },
  { city: 'Coimbatore',      coords: [76.9558, 11.0168], state: 'Tamil Nadu' },
  { city: 'Bodinayakanur',   coords: [77.3539, 10.0104], state: 'Tamil Nadu' },
  { city: 'Madurai',         coords: [78.1198,  9.9252], state: 'Tamil Nadu' },
  { city: 'Surat',           coords: [72.8311, 21.1702], state: 'Gujarat' },
  { city: 'Lucknow',         coords: [80.9462, 26.8467], state: 'Uttar Pradesh' },
  { city: 'Nagpur',          coords: [79.0882, 21.1458], state: 'Maharashtra' },
  { city: 'Bhopal',          coords: [77.4126, 23.2599], state: 'Madhya Pradesh' },
  { city: 'Indore',          coords: [75.8577, 22.7196], state: 'Madhya Pradesh' },
  { city: 'Visakhapatnam',   coords: [83.2185, 17.6868], state: 'Andhra Pradesh' },
  { city: 'Patna',           coords: [85.1376, 25.5941], state: 'Bihar' },
];

const defaultClients = [
  { id: 1, name: 'Arjun Sharma', email: 'arjun@example.com', phone: '+91 98765 43210', company: 'TechCorp India',    status: 'Active',   avatar: 'AS', city: 'Mumbai',          coords: [72.8777, 19.0760] },
  { id: 2, name: 'Priya Nair',   email: 'priya@example.com', phone: '+91 91234 56789', company: 'Nair Solutions',    status: 'Active',   avatar: 'PN', city: 'Kochi',            coords: [76.2673, 9.9312]  },
  { id: 3, name: 'Ravi Kumar',   email: 'ravi@example.com',  phone: '+91 99887 76655', company: 'Kumar Enterprises', status: 'Inactive', avatar: 'RK', city: 'Bengaluru',        coords: [77.5946, 12.9716] },
  { id: 4, name: 'Sneha Patel',  email: 'sneha@example.com', phone: '+91 88776 65544', company: 'Patel & Co',        status: 'Active',   avatar: 'SP', city: 'Bodinayakanur',    coords: [77.3539, 10.0104] },
];

export const getClients = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(CLIENTS_KEY));
    if (!stored) {
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(defaultClients));
      return defaultClients;
    }
    // migrate: merge coords/city from defaultClients for stored clients missing them
    let changed = false;
    const migrated = stored.map(s => {
      if (!s.coords) {
        const def = defaultClients.find(d => d.id === s.id);
        if (def) { changed = true; return { ...s, city: def.city, coords: def.coords }; }
      }
      return s;
    });
    if (changed) localStorage.setItem(CLIENTS_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return defaultClients;
  }
};

export const addClient = (client) => {
  const clients = getClients();
  const newClient = { ...client, id: Date.now() };
  clients.push(newClient);
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  window.dispatchEvent(new CustomEvent('clientsUpdated'));
  return newClient;
};

export const deleteClient = (id) => {
  const clients = getClients().filter(c => c.id !== id);
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  window.dispatchEvent(new CustomEvent('clientsUpdated'));
};
