using Bonfyre.Api.Models;

namespace Bonfyre.Api.Services;

public interface ITokenService
{
    string GenerateToken(User user);
}