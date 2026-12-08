namespace Recipendium_Reparsed.Models
{
    public sealed class SiteUser
    {
        public long UserId { get; set; }
        public string Permission { get; set; } = string.Empty;
    }
}