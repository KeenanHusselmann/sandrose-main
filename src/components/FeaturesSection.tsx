import desertSuite from "@/assets/desert-suite.jpg";
import savannaVilla from "@/assets/savanna-villa.jpg";
import oasisRoom from "@/assets/oasis-room.jpg";

const FeaturesSection = () => {
  const features = [
    {
      title: "Italian Architecture",
      description: "Authentic Italian design elements and elegant stonework that transport you to the heart of Tuscany. Every detail reflects centuries of architectural mastery.",
      image: savannaVilla
    },
    {
      title: "Luxury Suites",
      description: "Exquisitely appointed rooms with Latin-inspired décor, premium amenities, and sophisticated comfort that exceeds the highest expectations.",
      image: desertSuite
    },
    {
      title: "Namibian Hospitality",
      description: "Warm, personalized service rooted in Namibian traditions, where every moment is crafted to provide an unforgettable luxury experience in the heart of Africa.",
      image: oasisRoom
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            The Sand Rose Experience
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover what makes our Italian luxury guesthouse a destination of distinction
          </p>
        </div>

        <div className="space-y-20">
          {features.map((feature, index) => {
            const isEven = index % 2 === 0;
            
            return (
              <div key={index} className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12`}>
                <div className="flex-1">
                  <div className="max-w-2xl">
                    <div className="mb-6">
                      <h3 className="text-3xl font-bold text-foreground mb-4">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="relative rounded-lg overflow-hidden shadow-luxury group">
                    <img 
                      src={feature.image} 
                      alt={feature.title}
                      className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
