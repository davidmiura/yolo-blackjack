# Monitoring and Observability

## Monitoring Stack
- **Frontend Monitoring:** Vercel Analytics for Core Web Vitals, user interactions
- **Backend Monitoring:** Vercel Functions analytics for API performance  
- **Error Tracking:** Console logging (MVP), future: Sentry integration
- **Performance Monitoring:** Vercel Speed Insights for loading performance

## Key Metrics

**Frontend Metrics:**
- Core Web Vitals (LCP < 2.5s, FID < 100ms, CLS < 0.1)
- JavaScript errors and unhandled promise rejections
- API response times from client perspective
- User gesture interaction success rates

**Backend Metrics:**
- Request rate and response times by endpoint
- Error rate by API route and error type
- Database query performance (future)
- Memory usage and function cold starts

**Business Metrics:**
- Games started vs completed per environment
- Average session duration
- Environment switching patterns
- User retention (session return rate)
