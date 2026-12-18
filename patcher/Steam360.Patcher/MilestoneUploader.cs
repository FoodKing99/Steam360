sing System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace Steam360.Patcher;

public sealed class MilestoneUploader(HttpClient httpClient)
{
    public async Task UploadMilestoneAsync(
        string supabaseUrl,
        string anonKey,
        string userAccessToken,
        string userId,
        string achievementId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(supabaseUrl) || string.IsNullOrWhiteSpace(anonKey))
        {
            throw new ArgumentException("Supabase URL and anon key are required.");
        }

        if (string.IsNullOrWhiteSpace(userAccessToken) || string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("Authenticated user access token and user ID are required.");
        }

        string endpoint = $"{supabaseUrl.TrimEnd('/')}/rest/v1/achievement_unlocks";
        using HttpRequestMessage request = new(HttpMethod.Post, endpoint);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", userAccessToken);
        request.Headers.Add("apikey", anonKey);
        request.Headers.Add("Prefer", "return=representation,resolution=ignore-duplicates");

        string payload = JsonSerializer.Serialize(new[]
        {
            new
            {
                user_id = userId,
                achievement_id = achievementId
            }
        });

        request.Content = new StringContent(payload, Encoding.UTF8, "application/json");

        using HttpResponseMessage response = await httpClient.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            string body = await response.Content.ReadAsStringAsync(cancellationToken);
            throw new HttpRequestException(
                $"Milestone upload failed ({(int)response.StatusCode}): {body}");
        }
    }
}