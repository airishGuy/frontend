


function Hero() {
  return (
    <section className="relative overflow-hidden sm:py-32 py-14">
      {/* Light background */}
      <div className="absolute inset-0 bg-[#f0f0f0]" />

      {/* Subtle decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-black/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-black/5 rounded-full blur-3xl" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-300 mb-8 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-gray-800 animate-pulse" />
            <span className="text-xl font-medium text-gray-600">Live on Liteforge Testnet</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-6xl font-bold mb-6 leading-tight text-gray-900">
            Launch NFT Collections
            <br />
            <span className="text-gray-500">in Seconds</span>
          </h1>

          {/* Subheading */}
          <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
            Create and mint NFT collections with ease.
            Built for creators, by creators.
          </p>


        </div>
      </div>
    </section>
  );
}

export default Hero;
