export default function HotelCard({ hotel }) {
  if (!hotel) return null;

  // ✅ Backend base URL (adjust for prod)
  const BASE_URL = "http://localhost:8084";

  return (
    <div className="border rounded-lg shadow-md hover:shadow-lg transition bg-white overflow-hidden">
      {/* Hotel Image */}
      <img
        src={hotel.imageUrl ? `${BASE_URL}${hotel.imageUrl}` : "/default-placeholder.jpg"}
        alt={hotel.name || "Hotel"}
        className="w-full h-48 object-cover"
      />

      {/* Hotel Info */}
      <div className="p-4 space-y-2">
        <h3 className="font-bold text-xl text-gray-900">{hotel.name}</h3>
        <p className="text-gray-600 text-sm">{hotel.location}</p>

        {/* Rating */}
        {hotel.rating && (
          <p className="text-sm text-yellow-600 font-medium">
            ⭐ {hotel.rating}
          </p>
        )}
      </div>
    </div>
  );
}
