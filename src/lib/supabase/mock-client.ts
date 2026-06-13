// Browser-safe mock Supabase client for client-side components.
// No file system imports to prevent bundler errors in the browser.

class MockBrowserQueryBuilder {
  table: string;
  constructor(table: string) {
    this.table = table;
  }
  select() { return this; }
  eq() { return this; }
  gte() { return this; }
  not() { return this; }
  or() { return this; }
  order() { return this; }
  limit() { return this; }
  async insert() { return { data: null, error: null }; }
  async update() { return { data: null, error: null }; }
  single() { return this; }
  then(onfulfilled?: (value: any) => any) {
    return Promise.resolve({ data: [], count: 0, error: null }).then(onfulfilled);
  }
}

class MockBrowserSupabaseClient {
  auth = {
    getUser: async () => {
      return { data: { user: { email: "admin@yourdomain.com" } }, error: null };
    },
    signInWithPassword: async ({ email, password }: any) => {
      return { data: { user: { email: "admin@yourdomain.com" } }, error: null };
    },
    signOut: async () => {
      return { error: null };
    }
  };

  storage = {
    from: () => ({
      upload: async () => ({ data: { path: "dummy" }, error: null }),
      createSignedUrl: async () => ({ data: { signedUrl: "dummy" }, error: null })
    })
  };

  from(table: string) {
    return new MockBrowserQueryBuilder(table);
  }
}

export function createMockSupabaseClient() {
  return new MockBrowserSupabaseClient();
}
