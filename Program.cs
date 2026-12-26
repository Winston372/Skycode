using Microsoft.AspNetCore.Builder;

// Serve the same game as the Node preview. The server has no game logic or database.
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = "dist"
});
var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
app.Run();
