import { GraphQLClient } from 'graphql-request';

// Get the endpoint from environment variables with better fallback
const getHygraphEndpoint = () => {
  // Try different environment variable names
  const endpoints = [
    process.env.NEXT_PUBLIC_HYGRAPH_ENDPOINT,
    process.env.HYGRAPH_API_ENDPOINT,
    process.env.HYGRAPH_ENDPOINT,
  ];
  
  const endpoint = endpoints.find(ep => ep && ep !== 'your_endpoint_here');
  
  if (!endpoint) {
    const fallbackEndpoint = 'https://us-west-2.cdn.hygraph.com/content/cm7m0g1cp01uo06uxsh2phl59/master';
    console.warn('No valid Hygraph endpoint found in environment variables, using fallback:', fallbackEndpoint);
    return fallbackEndpoint;
  }
  
  return endpoint;
};

const hygraphApiEndpoint = getHygraphEndpoint();

// Create client with proper configuration for edge runtime
export const hygraph = new GraphQLClient(hygraphApiEndpoint, {
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'Kirby-Cope-Blog/1.0',
    // Add auth token if available
    ...(process.env.HYGRAPH_AUTH_TOKEN && 
        process.env.HYGRAPH_AUTH_TOKEN !== 'your_auth_token_if_needed' && {
          Authorization: `Bearer ${process.env.HYGRAPH_AUTH_TOKEN}`
        })
  },
  // Configure for production
  timeout: 30000, // 30 second timeout
  errorPolicy: 'all', // Return partial data on errors
});

// Log configuration in development
if (process.env.NODE_ENV === 'development') {
  console.log('Hygraph client configured with endpoint:', hygraphApiEndpoint);
  console.log('Environment variables check:', {
    NEXT_PUBLIC_HYGRAPH_ENDPOINT: !!process.env.NEXT_PUBLIC_HYGRAPH_ENDPOINT,
    HYGRAPH_API_ENDPOINT: !!process.env.HYGRAPH_API_ENDPOINT,
    HYGRAPH_AUTH_TOKEN: !!process.env.HYGRAPH_AUTH_TOKEN,
    NODE_ENV: process.env.NODE_ENV,
  });
}
