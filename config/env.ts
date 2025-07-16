/**
 * Environment configuration with fallback values for development
 */

const getEnvironmentVariable = (key: string): string => {
  // For development, provide a fallback if env var is missing
  if (process.env.NODE_ENV === 'development' && !process.env[key]) {
    console.warn(`Warning: Environment variable ${key} not found, using fallback value`);
    
    // Fallback values for development only
    if (key === 'NEXT_PUBLIC_HYGRAPH_ENDPOINT') {
      return 'https://us-west-2.cdn.hygraph.com/content/cm7m0g1cp01uo06uxsh2phl59/master';
    }
  }
  
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Environment variable ${key} is missing. Please check your .env* files.`
    );
  }
  
  return value;
};

export const config = {
  hygraphApi: getEnvironmentVariable('NEXT_PUBLIC_HYGRAPH_ENDPOINT'),
};
