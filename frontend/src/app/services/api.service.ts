import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  ApiResponse, 
  Profile, 
  Project, 
  Skill, 
  Experience, 
  ContactMessage 
} from '../core/models/portfolio.models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // --- Profile ---
  getProfile(): Observable<ApiResponse<Profile>> {
    return this.http.get<ApiResponse<Profile>>(`${this.baseUrl}/profile`);
  }

  updateProfile(profileData: Partial<Profile>): Observable<ApiResponse<Profile>> {
    return this.http.put<ApiResponse<Profile>>(`${this.baseUrl}/profile`, profileData);
  }

  // --- Projects ---
  getProjects(params?: { category?: string; featured?: boolean }): Observable<ApiResponse<Project[]>> {
    let url = `${this.baseUrl}/projects`;
    const queryParams: string[] = [];
    if (params?.category && params.category !== 'Tous') {
      queryParams.push(`category=${encodeURIComponent(params.category)}`);
    }
    if (params?.featured !== undefined) {
      queryParams.push(`featured=${params.featured}`);
    }
    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }
    return this.http.get<ApiResponse<Project[]>>(url);
  }

  getProjectBySlug(slug: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/projects/${slug}`);
  }

  createProject(project: Project): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${this.baseUrl}/projects`, project);
  }

  updateProject(id: string, project: Partial<Project>): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`, project);
  }

  deleteProject(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/projects/${id}`);
  }

  // --- Skills ---
  getSkills(): Observable<ApiResponse<Skill[]>> {
    return this.http.get<ApiResponse<Skill[]>>(`${this.baseUrl}/skills`);
  }

  createSkill(skill: Skill): Observable<ApiResponse<Skill>> {
    return this.http.post<ApiResponse<Skill>>(`${this.baseUrl}/skills`, skill);
  }

  updateSkill(id: string, skill: Partial<Skill>): Observable<ApiResponse<Skill>> {
    return this.http.put<ApiResponse<Skill>>(`${this.baseUrl}/skills/${id}`, skill);
  }

  deleteSkill(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/skills/${id}`);
  }

  // --- Experiences ---
  getExperiences(): Observable<ApiResponse<Experience[]>> {
    return this.http.get<ApiResponse<Experience[]>>(`${this.baseUrl}/experiences`);
  }

  createExperience(exp: Experience): Observable<ApiResponse<Experience>> {
    return this.http.post<ApiResponse<Experience>>(`${this.baseUrl}/experiences`, exp);
  }

  updateExperience(id: string, exp: Partial<Experience>): Observable<ApiResponse<Experience>> {
    return this.http.put<ApiResponse<Experience>>(`${this.baseUrl}/experiences/${id}`, exp);
  }

  deleteExperience(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/experiences/${id}`);
  }

  reorderExperiences(items: { id: string; order: number }[]): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/experiences/reorder`, { items });
  }

  // --- Contact Messages ---
  sendMessage(message: { name: string; email: string; subject?: string; message: string }): Observable<ApiResponse<ContactMessage>> {
    return this.http.post<ApiResponse<ContactMessage>>(`${this.baseUrl}/contact`, message);
  }

  getMessages(): Observable<ApiResponse<ContactMessage[]>> {
    return this.http.get<ApiResponse<ContactMessage[]>>(`${this.baseUrl}/contact`);
  }

  toggleMessageRead(id: string): Observable<ApiResponse<ContactMessage>> {
    return this.http.patch<ApiResponse<ContactMessage>>(`${this.baseUrl}/contact/${id}/read`, {});
  }

  deleteMessage(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/contact/${id}`);
  }

  // --- Cloudinary Uploads ---
  uploadFile(file: File): Observable<{ success: boolean; url: string; public_id?: string; message?: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ success: boolean; url: string; public_id?: string; message?: string }>(
      `${this.baseUrl}/upload`, 
      formData
    );
  }

  // --- Direct File Download (Forces browser to download on local machine) ---
  downloadCv(cvUrl?: string, filename: string = 'CV_Ibrahima_GNINGUE.pdf'): void {
    if (!cvUrl) return;

    // 1. If it's a Cloudinary link, inject the attachment flag
    if (cvUrl.includes('cloudinary.com') && cvUrl.includes('/upload/')) {
      const cleanName = filename.replace(/\.[^/.]+$/, "");
      const downloadUrl = cvUrl.replace('/upload/', `/upload/fl_attachment:${cleanName}/`);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', filename);
      link.setAttribute('target', '_self');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // 2. Fetch blob for direct client-side save without opening a new tab
    fetch(cvUrl)
      .then(response => {
        if (!response.ok) throw new Error('Download error');
        return response.blob();
      })
      .then(blob => {
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      })
      .catch(() => {
        const link = document.createElement('a');
        link.href = cvUrl;
        link.setAttribute('download', filename);
        link.setAttribute('target', '_self');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
  }
}
