/**
 * Mock Database Query Tool
 * Simulates querying a database
 */

export const databaseQueryToolDefinition = {
  name: 'database_query',
  description: 'Query a mock database for information',
  inputSchema: {
    type: 'object' as const,
    properties: {
      query: {
        type: 'string',
        description: 'SQL-like query string'
      }
    },
    required: ['query']
  }
};

export async function executeDatabaseQuery(args: { query: string }) {
  // Simulate database query delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Mock database results based on query
  const results = generateMockDatabaseResults(args.query);

  return {
    content: [
      {
        type: 'text',
        text: `📊 Database Query Results:\n\nQuery: ${args.query}\n\n${results}`
      }
    ]
  };
}

function generateMockDatabaseResults(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('users') || lowerQuery.includes('user')) {
    return `Found 3 users:

| ID  | Name          | Email                | Role    |
|-----|---------------|----------------------|---------|
| 1   | Alice Smith   | alice@example.com    | Admin   |
| 2   | Bob Johnson   | bob@example.com      | User    |
| 3   | Carol Davis   | carol@example.com    | User    |

Total rows: 3`;
  }

  if (lowerQuery.includes('products') || lowerQuery.includes('product')) {
    return `Found 4 products:

| ID  | Name              | Price   | Stock |
|-----|-------------------|---------|-------|
| 101 | Laptop            | $999    | 15    |
| 102 | Wireless Mouse    | $29     | 50    |
| 103 | Keyboard          | $79     | 30    |
| 104 | Monitor           | $299    | 12    |

Total rows: 4`;
  }

  if (lowerQuery.includes('orders') || lowerQuery.includes('order')) {
    return `Found 5 recent orders:

| Order ID | Customer      | Total   | Status    | Date       |
|----------|---------------|---------|-----------|------------|
| 1001     | Alice Smith   | $1,028  | Shipped   | 2024-01-15 |
| 1002     | Bob Johnson   | $299    | Delivered | 2024-01-14 |
| 1003     | Carol Davis   | $79     | Processing| 2024-01-16 |
| 1004     | Alice Smith   | $29     | Delivered | 2024-01-13 |
| 1005     | Bob Johnson   | $999    | Shipped   | 2024-01-16 |

Total rows: 5`;
  }

  // Generic response
  return `Executed query successfully.

Sample results:
- Record 1: Data matching query "${query}"
- Record 2: More data from database
- Record 3: Additional results

Note: This is a mock database. In a real MCP server, this would connect to an actual database.`;
}
