import { GraphQLClient } from 'graphql-request';

// Get the endpoint from environment variables
const hygraphApiEndpoint = process.env.NEXT_PUBLIC_HYGRAPH_ENDPOINT || 
  process.env.HYGRAPH_API_ENDPOINT || 
  'https://us-west-2.cdn.hygraph.com/content/cm7m0g1cp01uo06uxsh2phl59/master';

// Create client with proper configuration
export const hygraph = new GraphQLClient(hygraphApiEndpoint, {
  headers: {
    'Content-Type': 'application/json',
    // Add auth token if available
    ...(process.env.HYGRAPH_AUTH_TOKEN && 
        process.env.HYGRAPH_AUTH_TOKEN !== 'your_auth_token_if_needed' && {
          Authorization: `Bearer ${process.env.HYGRAPH_AUTH_TOKEN}`
        })
  },
  // Add timeout for production
  timeout: 10000,
  // Ensure we don't cache requests inappropriately
  cache: 'no-cache'
});

// Log configuration in development
if (process.env.NODE_ENV === 'development') {
  console.log('Hygraph client configured with endpoint:', hygraphApiEndpoint);
}
