"use client";

import { useState } from "react"

export default function Page() {
  const [currentSection, setCurrentSection] = useState("home")

  return (
    <div className="min-h-screen bg-white">
      {/* Simple Navbar */}
      <nav className="py-4 border-b">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg"></div>
            <span className="text-lg font-semibold">AeroDynamics Pro</span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => setCurrentSection("home")}
              className={`text-sm font-medium ${currentSection === "home" ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`}
            >
              Home
            </button>
            <button 
              onClick={() => setCurrentSection("simulator")}
              className={`text-sm font-medium ${currentSection === "simulator" ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`}
            >
              Simulator
            </button>
            <button 
              onClick={() => setCurrentSection("features")}
              className={`text-sm font-medium ${currentSection === "features" ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`}
            >
              Features
            </button>
          </div>
          
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Get Started
          </button>
        </div>
      </nav>

      {/* Content */}
      {currentSection === "home" && (
        <>
          {/* Hero Section */}
          <section className="py-24 bg-gradient-to-br from-blue-50 to-white">
            <div className="container mx-auto px-4">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h1 className="text-4xl lg:text-6xl font-bold">
                    Optimize Your{" "}
                    <span className="text-blue-600">
                      Aerodynamic Performance
                    </span>
                  </h1>
                  <p className="text-xl text-gray-600">
                    Advanced road bike simulator with real-time aerodynamic analysis, customizable rider parameters, and precision 3D modeling.
                  </p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setCurrentSection("simulator")}
                      className="bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700"
                    >
                      Launch Simulator
                    </button>
                    <button className="border border-gray-300 px-8 py-3 rounded-full font-medium hover:bg-gray-50">
                      Watch Demo
                    </button>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-100 to-gray-100 rounded-3xl h-96 flex items-center justify-center">
                  <div className="text-gray-500 font-medium">Hero Image Placeholder</div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-24">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-3xl lg:text-5xl font-bold mb-6">
                  Advanced Simulation Features
                </h2>
                <p className="text-xl text-gray-600">
                  Professional-grade aerodynamic analysis with real-time 3D visualization
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  {
                    title: "Real-Time Aerodynamics",
                    description: "Live calculations of drag coefficient, power requirements, and wind resistance based on rider position and bike geometry"
                  },
                  {
                    title: "3D Body Modeling", 
                    description: "Accurate cyclist proportions generated from anthropometric data with realistic positioning and movement animation"
                  },
                  {
                    title: "Performance Analytics",
                    description: "Comprehensive data output including watts, speed, efficiency metrics, and optimization recommendations"
                  }
                ].map((feature, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="bg-blue-100 rounded-xl h-48 mb-6 flex items-center justify-center">
                      <div className="text-gray-500 font-medium">Feature Image</div>
                    </div>
                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {currentSection === "simulator" && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-4">Aerodynamic Road Bike Simulator</h1>
              <p className="text-gray-600">Configure parameters and analyze performance</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-100 to-blue-100 rounded-xl h-96 flex items-center justify-center">
              <div className="text-center">
                <div className="text-gray-500 font-medium mb-4">3D Simulation Interface</div>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                  Start Simulation
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {currentSection === "features" && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-4">Features Overview</h1>
              <p className="text-gray-600 mb-8">Detailed information about our simulation capabilities</p>
              
              <div className="grid md:grid-cols-2 gap-8 text-left">
                <div className="bg-white border border-gray-200 rounded-xl p-8">
                  <h3 className="text-xl font-bold mb-4">Technical Specifications</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Real-time physics calculations</li>
                    <li>• High-precision 3D rendering</li>
                    <li>• Customizable rider parameters</li>
                    <li>• Advanced aerodynamic modeling</li>
                  </ul>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-8">
                  <h3 className="text-xl font-bold mb-4">Use Cases</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Professional cycling teams</li>
                    <li>• Equipment manufacturers</li>
                    <li>• Research institutions</li>
                    <li>• Individual athletes</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-16 bg-gray-50 border-t">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg"></div>
              <span className="text-lg font-semibold">AeroDynamics Pro</span>
            </div>
            <p className="text-gray-600 mb-8">Professional Aerodynamic Simulation Platform</p>
            
            <div className="flex justify-center gap-8 text-sm text-gray-500">
              <a href="#" className="hover:text-gray-700">Documentation</a>
              <a href="#" className="hover:text-gray-700">API Reference</a>
              <a href="#" className="hover:text-gray-700">Support</a>
              <a href="#" className="hover:text-gray-700">Privacy</a>
            </div>
            
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                © 2024 AeroDynamics Pro. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}