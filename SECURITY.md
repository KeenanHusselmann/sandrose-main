# Security checklist for Sand Rose Guesthouse

## Environment Variables
- [ ] Move sensitive data to environment variables
- [ ] Never commit .env files to version control
- [ ] Use different keys for development and production

## Supabase Security
- [ ] Enable Row Level Security (RLS) on all tables
- [ ] Configure proper authentication policies
- [ ] Use service role key only on server-side
- [ ] Limit database permissions

## Frontend Security
- [ ] Sanitize user inputs
- [ ] Validate all form data
- [ ] Use HTTPS in production
- [ ] Implement proper error handling
- [ ] Use secure headers

## Deployment Security
- [ ] Enable HTTPS
- [ ] Set up proper CORS policies
- [ ] Use secure hosting platform
- [ ] Implement rate limiting
- [ ] Monitor for security vulnerabilities

## Code Quality
- [ ] Run ESLint regularly
- [ ] Fix TypeScript errors
- [ ] Use proper TypeScript types
- [ ] Implement error boundaries
- [ ] Add input validation
