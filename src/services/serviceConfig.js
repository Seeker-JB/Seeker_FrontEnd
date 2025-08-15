// Service Configuration - Using Spring Boot API

// Import real API services
import { educationService, projectService } from './portfolioService';
import postService from './postService';

// Export services directly (no more mock switching)
export const configuredEducationService = educationService;
export const configuredProjectService = projectService;
export const configuredPostService = postService;

console.log('🔧 Service Configuration: SPRING BOOT API');
