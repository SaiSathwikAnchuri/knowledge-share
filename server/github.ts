import { randomUUID } from "crypto";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  updated_at: string;
  language: string;
  stargazers_count: number;
}

interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string;
  state: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  user: {
    login: string;
    avatar_url: string;
  };
  labels: Array<{
    name: string;
    color: string;
  }>;
}

interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  body: string;
  state: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  merged_at: string | null;
  user: {
    login: string;
    avatar_url: string;
  };
  head: {
    ref: string;
  };
  base: {
    ref: string;
  };
}

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
  html_url: string;
  author: {
    login: string;
    avatar_url: string;
  } | null;
}

export class GitHubService {
  private token: string | null;
  private baseUrl = 'https://api.github.com';

  constructor() {
    this.token = process.env.GITHUB_TOKEN || null;
  }

  private async makeRequest(endpoint: string): Promise<any> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'Knowledge-Transfer-Platform'
    };

    if (this.token) {
      headers.Authorization = `token ${this.token}`;
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, { headers });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('GitHub API authentication failed. Please check your token.');
        }
        if (response.status === 403) {
          throw new Error('GitHub API rate limit exceeded or access forbidden.');
        }
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('GitHub API request failed:', error);
      throw error;
    }
  }

  async getRepositories(org: string): Promise<GitHubRepo[]> {
    return await this.makeRequest(`/orgs/${org}/repos?sort=updated&per_page=20`);
  }

  async getRepositoryIssues(owner: string, repo: string): Promise<GitHubIssue[]> {
    return await this.makeRequest(`/repos/${owner}/${repo}/issues?state=all&per_page=20`);
  }

  async getRepositoryPullRequests(owner: string, repo: string): Promise<GitHubPullRequest[]> {
    return await this.makeRequest(`/repos/${owner}/${repo}/pulls?state=all&per_page=20`);
  }

  async getRepositoryCommits(owner: string, repo: string): Promise<GitHubCommit[]> {
    return await this.makeRequest(`/repos/${owner}/${repo}/commits?per_page=20`);
  }

  async getUserRepositories(username: string): Promise<GitHubRepo[]> {
    return await this.makeRequest(`/users/${username}/repos?sort=updated&per_page=20`);
  }

  // Convert GitHub data to knowledge items
  convertRepoToKnowledgeItem(repo: GitHubRepo) {
    return {
      id: randomUUID(),
      title: `Repository: ${repo.name}`,
      content: `# ${repo.full_name}\n\n${repo.description || 'No description available'}\n\n**Language:** ${repo.language || 'Not specified'}\n**Stars:** ${repo.stargazers_count}\n\n[View on GitHub](${repo.html_url})`,
      excerpt: repo.description || `GitHub repository: ${repo.name}`,
      type: 'github',
      status: 'active',
      tags: [repo.language, 'repository'].filter(Boolean),
      authorId: 'github-system',
      teamId: 'engineering',
      sourceUrl: repo.html_url,
      metadata: {
        github_id: repo.id,
        stars: repo.stargazers_count,
        language: repo.language
      },
      views: 0,
      votes: 0,
      createdAt: new Date(repo.updated_at),
      updatedAt: new Date(repo.updated_at)
    };
  }

  convertIssueToKnowledgeItem(issue: GitHubIssue, repoName: string) {
    const labels = issue.labels.map(label => label.name);
    return {
      id: randomUUID(),
      title: `Issue #${issue.number}: ${issue.title}`,
      content: `# ${issue.title}\n\n**Repository:** ${repoName}\n**Status:** ${issue.state}\n**Author:** ${issue.user.login}\n\n## Description\n\n${issue.body || 'No description provided'}\n\n[View on GitHub](${issue.html_url})`,
      excerpt: `GitHub issue in ${repoName}: ${issue.title}`,
      type: 'github',
      status: issue.state === 'open' ? 'active' : 'archived',
      tags: ['issue', ...labels].slice(0, 5),
      authorId: issue.user.login,
      teamId: 'engineering',
      sourceUrl: issue.html_url,
      metadata: {
        github_id: issue.id,
        issue_number: issue.number,
        state: issue.state,
        labels: labels
      },
      views: 0,
      votes: 0,
      createdAt: new Date(issue.created_at),
      updatedAt: new Date(issue.updated_at)
    };
  }

  convertPRToKnowledgeItem(pr: GitHubPullRequest, repoName: string) {
    return {
      id: randomUUID(),
      title: `PR #${pr.number}: ${pr.title}`,
      content: `# ${pr.title}\n\n**Repository:** ${repoName}\n**Status:** ${pr.state}\n**Author:** ${pr.user.login}\n**Branch:** ${pr.head.ref} → ${pr.base.ref}\n\n## Description\n\n${pr.body || 'No description provided'}\n\n[View on GitHub](${pr.html_url})`,
      excerpt: `Pull request in ${repoName}: ${pr.title}`,
      type: 'github',
      status: pr.state === 'open' ? 'active' : pr.merged_at ? 'archived' : 'draft',
      tags: ['pull-request', pr.head.ref, pr.base.ref].filter(Boolean),
      authorId: pr.user.login,
      teamId: 'engineering',
      sourceUrl: pr.html_url,
      metadata: {
        github_id: pr.id,
        pr_number: pr.number,
        state: pr.state,
        merged_at: pr.merged_at,
        head_ref: pr.head.ref,
        base_ref: pr.base.ref
      },
      views: 0,
      votes: 0,
      createdAt: new Date(pr.created_at),
      updatedAt: new Date(pr.updated_at)
    };
  }

  convertCommitToKnowledgeItem(commit: GitHubCommit, repoName: string) {
    return {
      id: randomUUID(),
      title: `Commit: ${commit.commit.message.split('\n')[0]}`,
      content: `# ${commit.commit.message.split('\n')[0]}\n\n**Repository:** ${repoName}\n**Author:** ${commit.commit.author.name}\n**SHA:** ${commit.sha.substring(0, 7)}\n\n## Commit Message\n\n${commit.commit.message}\n\n[View on GitHub](${commit.html_url})`,
      excerpt: `Git commit in ${repoName}: ${commit.commit.message.split('\n')[0]}`,
      type: 'github',
      status: 'active',
      tags: ['commit', 'git'],
      authorId: commit.author?.login || commit.commit.author.name,
      teamId: 'engineering',
      sourceUrl: commit.html_url,
      metadata: {
        sha: commit.sha,
        commit_date: commit.commit.author.date
      },
      views: 0,
      votes: 0,
      createdAt: new Date(commit.commit.author.date),
      updatedAt: new Date(commit.commit.author.date)
    };
  }
}

export const githubService = new GitHubService();