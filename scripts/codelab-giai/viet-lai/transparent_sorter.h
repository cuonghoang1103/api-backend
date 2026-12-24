#pragma once
#include <array>
#include <iomanip>
#include <map>
#include <vector>
#include <algorithm>
#include <cmath>
#include <iostream>
#include <sstream>

struct TransparentObject {
    int id;
    float x, y, z;
    float radius;
    float alpha;
};

struct Cluster {
    int tileX, tileY, tileZ;
    std::vector<std::pair<int, float>> objects; // id, distance pairs
};

class TransparentSorter {
public:
    int screenWidth, screenHeight, depthSlices;
    int tileSizeX, tileSizeY;
    std::vector<TransparentObject> objects;
    float camX, camY, camZ;
    std::vector<Cluster> clusters;
    
    TransparentSorter() : screenWidth(0), screenHeight(0), depthSlices(0),
                          tileSizeX(0), tileSizeY(0), camX(0), camY(0), camZ(0) {}
    
    // Index of the tile or slice that holds v, kept inside [0, count - 1]
    static int cell(float v, float size, int count) {
        return std::clamp(static_cast<int>(std::floor(v / size)), 0, count - 1);
    }

    void assignToClusters() {
        const int tilesX = (screenWidth + tileSizeX - 1) / tileSizeX;
        const int tilesY = (screenHeight + tileSizeY - 1) / tileSizeY;
        float maxDepth = 0.0f;
        for (const auto& o : objects) maxDepth = std::max(maxDepth, o.z + o.radius);
        const float slice = maxDepth > 0.0f ? maxDepth / depthSlices : 1.0f;

        // std::map keeps the clusters ordered by tile X, then tile Y, then slice
        std::map<std::array<int, 3>, Cluster> found;
        for (const auto& o : objects) {
            const float dx = o.x - camX, dy = o.y - camY, dz = o.z - camZ;
            const float distance = std::sqrt(dx * dx + dy * dy + dz * dz);
            for (int tx = cell(o.x - o.radius, tileSizeX, tilesX); tx <= cell(o.x + o.radius, tileSizeX, tilesX); ++tx)
                for (int ty = cell(o.y - o.radius, tileSizeY, tilesY); ty <= cell(o.y + o.radius, tileSizeY, tilesY); ++ty)
                    for (int tz = cell(o.z - o.radius, slice, depthSlices); tz <= cell(o.z + o.radius, slice, depthSlices); ++tz) {
                        Cluster& c = found[{tx, ty, tz}];
                        c.tileX = tx; c.tileY = ty; c.tileZ = tz;
                        c.objects.push_back({o.id, distance});
                    }
        }
        for (auto& entry : found) clusters.push_back(std::move(entry.second));
    }

    void sortClusters() {
        for (auto& c : clusters)
            std::sort(c.objects.begin(), c.objects.end(), [](const auto& a, const auto& b) {
                return a.second != b.second ? a.second > b.second : a.first < b.first;
            });
    }

    void printResults() {
        if (clusters.empty()) { std::cout << "NO_TRANSPARENT_OBJECTS\n"; return; }
        std::cout << std::fixed << std::setprecision(1);
        for (const auto& c : clusters) {
            std::cout << "Tile " << c.tileX << "," << c.tileY << ",Z=" << c.tileZ << ": " << c.objects.size() << " object(s)\n";
            for (const auto& o : c.objects) std::cout << o.first << " " << o.second << "\n";
        }
    }
};

inline void parseAndProcess() {
    TransparentSorter s;
    int n = 0;
    std::cin >> s.screenWidth >> s.screenHeight >> s.depthSlices >> s.tileSizeX >> s.tileSizeY >> n;
    s.objects.resize(n);
    for (auto& o : s.objects) std::cin >> o.id >> o.x >> o.y >> o.z >> o.radius >> o.alpha;
    std::cin >> s.camX >> s.camY >> s.camZ;
    s.assignToClusters();
    s.sortClusters();
    s.printResults();
}
