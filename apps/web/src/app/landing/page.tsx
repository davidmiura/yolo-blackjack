import Image from "next/image";

export default function LandingPage() {
  return (
    <div className="bg-blue-100 min-h-screen">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-blue-600">YOLO Blackjack</h1>
          <nav>
            <a href="#about" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">About</a>
            <a href="#features" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Features</a>
            <a href="#signup" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Sign Up</a>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-5xl font-extrabold text-gray-800 mb-4">Welcome to a Whole New Deal!</h2>
        <p className="text-xl text-gray-600 mb-8">
          This ain't your grandpa's Blackjack. It's a whimsical adventure where the environment is your friend (mostly).
        </p>
        <div className="flex justify-center mb-8">
          <Image
            src="https://placehold.co/600x400/a2d2ff/3d405b.png?text=YOLO+Blackjack"
            alt="YOLO Blackjack Game"
            width={600}
            height={400}
            className="rounded-lg shadow-xl"
          />
        </div>

        <section id="about" className="py-16">
          <h3 className="text-4xl font-bold text-gray-800 mb-4">What is YOLO Blackjack?</h3>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            YOLO Blackjack is a fun, casual take on the classic card game. Forget the serious casino vibes! Here, you'll play in wacky environments like a chaotic kitchen or a sudsy washing machine. These environments can help you out of a tight spot with "Rescue" mechanics, or offer unique ways to win with special "Victory" conditions.
          </p>
        </section>

        <section id="features" className="py-16 bg-white rounded-lg shadow-md">
          <h3 className="text-4xl font-bold text-gray-800 mb-8">Features that'll make you say "YOLO!"</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-6">
              <h4 className="text-2xl font-bold text-blue-600 mb-2">Rescue Me!</h4>
              <p className="text-gray-600">
                Busted? No problem! The environment can save you. In the kitchen, you might get an "Ingredient Swap" to change your hand. In the washing machine, a "Spin Cycle" could wash away your troubles (and a bad card).
              </p>
              <div className="mt-4">
                <Image
                  src="https://placehold.co/300x200/ffb703/3d405b.png?text=Rescue+Mechanics"
                  alt="Rescue Mechanics"
                  width={300}
                  height={200}
                  className="rounded-lg shadow-md mx-auto"
                />
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-2xl font-bold text-blue-600 mb-2">Victory Royale!</h4>
              <p className="text-gray-600">
                Winning isn't just about getting 21. Each environment has its own set of "Victory Conditions." Become a "Master Chef" in the kitchen by reaching a high score, or a "Spin Cycle Master" in the washing machine by surviving for a certain amount of time.
              </p>
              <div className="mt-4">
                <Image
                  src="https://placehold.co/300x200/8ecae6/3d405b.png?text=Victory+Conditions"
                  alt="Victory Conditions"
                  width={300}
                  height={200}
                  className="rounded-lg shadow-md mx-auto"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="signup" className="py-16">
          <h3 className="text-4xl font-bold text-gray-800 mb-4">Ready to Play?</h3>
          <p className="text-lg text-gray-600 mb-8">
            YOLO Blackjack is coming soon! Sign up with your email to get updates and be the first to know when it's ready.
          </p>
          <form className="max-w-md mx-auto">
            <div className="flex items-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-r-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                Sign Up
              </button>
            </div>
          </form>
        </section>
      </main>

      <footer className="bg-white mt-16">
        <div className="container mx-auto px-4 py-4 text-center text-gray-600">
          <p>&copy; 2025 YOLO Blackjack. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}