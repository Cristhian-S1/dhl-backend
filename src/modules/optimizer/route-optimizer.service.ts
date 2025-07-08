import * as tf from '@tensorflow/tfjs';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { Route } from 'src/database/entities/route.entity';
import { Repository } from 'typeorm';
import {
  RouteTraffic,
  RouteWeather,
} from 'src/common/constants/route.constants';

/** Utilidades de coste */
const TRAFFIC_MAP: Record<RouteTraffic, number> = {
  ligero: 1,
  moderado: 2,
  pesado: 3,
  detenido: 4,
};
const WEATHER_MAP: Record<RouteWeather, number> = {
  soleado: 1,
  nublado: 2,
  lluvioso: 3,
  tormenta: 4,
  niebla: 5,
  viento: 6,
};

const W = tf.tensor1d([1, 3, 2, 1]); // pesos heurísticos; cámbialos cuando tengas modelo

@Injectable()
export class RouteOptimizerService {
  constructor(
    @InjectRepository(ListAssignment)
    private assignmentRepo: Repository<ListAssignment>,
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
  ) {}

  checkConnectivity(
    startId: number,
    destinationIds: number[],
    routes: Route[],
  ): boolean {
    if (destinationIds.length === 0) return true;

    // Construir grafo no dirigido
    const graph: Record<number, number[]> = {};

    routes.forEach((route) => {
      const u = route.origin.branch_id;
      const v = route.destination.branch_id;

      // Agregar arista en ambas direcciones
      graph[u] = graph[u] || [];
      graph[u].push(v);
      graph[v] = graph[v] || [];
      graph[v].push(u);
    });

    // BFS para verificar conectividad
    const visited = new Set<number>();
    const queue = [startId];
    visited.add(startId);

    while (queue.length > 0) {
      const node = queue.shift()!;

      // Recorrer vecinos
      for (const neighbor of graph[node] || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    // Verificar si todos los destinos fueron visitados
    return destinationIds.every((id) => visited.has(id));
  }

  /** Devuelve el array de branch_ids en el orden óptimo */
  async optimize(startId: number, destinationIds: number[]) {
    /* 1) Obtener TODAS las rutas activas de la tabla -------------------- */
    const routes = await this.routeRepo.find({
      where: { isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!routes.length)
      throw new BadRequestException('No existen rutas registradas');

    /* 2) Calcular coste (tensor) por arista ----------------------------- */
    const featureT = tf.tensor2d(
      routes.map((r) => [
        r.distance_km,
        TRAFFIC_MAP[r.traffic_pattern as RouteTraffic] ?? 3,
        WEATHER_MAP[r.weather_condition as RouteWeather] ?? 3,
        this.timeToFloat(r.estimed_time),
      ]),
    );
    const edgeCosts = tf.sum(tf.mul(featureT, W), 1).arraySync() as number[];

    /* 3) Construir grafo bidireccional --------------------------------- */
    type Edge = { to: number; cost: number; route: Route };
    const adj: Record<number, Edge[]> = {};
    const edgeByPair = new Map<string, Route>(); // “u-v” ↔ Route más barata

    routes.forEach((r, i) => {
      const register = (from: number, to: number) => {
        // guarda la arista en adj
        (adj[from] ||= []).push({ to, cost: edgeCosts[i], route: r });

        // trackea la ruta más barata para persistir luego
        const key = `${from}-${to}`;
        if (
          !edgeByPair.has(key) ||
          edgeCosts[i] < edgeByPair.get(key)!.distance_km
        ) {
          edgeByPair.set(key, r);
        }
      };
      register(r.origin.branch_id, r.destination.branch_id);
      register(r.destination.branch_id, r.origin.branch_id); // ↔ bidireccional
    });

    /* 4) Greedy-TSP: escoger destino más cercano usando Dijkstra -------- */
    const ordered: number[] = [startId];
    const remaining = new Set(destinationIds);

    while (remaining.size) {
      const current = ordered[ordered.length - 1];
      const { dist, prev } = this.dijkstra(current, adj);

      // destino pendiente con menor coste accesible
      let best = -1,
        bestCost = Infinity;
      remaining.forEach((node) => {
        if (dist[node] < bestCost) {
          bestCost = dist[node];
          best = node;
        }
      });
      if (best === -1 || bestCost === Infinity)
        throw new BadRequestException(
          `No se halló camino desde la sucursal ${current} al resto de destinos`,
        );

      // reconstruir sub-camino current → … → best
      const subPath: number[] = [];
      for (let at: number | undefined = best; at !== undefined; at = prev[at]) {
        subPath.push(at);
      }
      subPath.reverse(); // queda [current, ..., best]
      subPath.shift(); // elimina el duplicado de current
      ordered.push(...subPath);

      remaining.delete(best);
    }

    return { ordered, adj, edgeByPair };
  }
  timeToFloat(hhmm: string) {
    const [h, m] = hhmm.split(':').map(Number);
    return h + m / 60;
  }

  dijkstra(
    source: number,
    adj: Record<number, { to: number; cost: number }[]>,
  ) {
    const dist: Record<number, number> = {};
    const prev: Record<number, number | undefined> = {};
    const pq = new Set(Object.keys(adj).map(Number));

    Object.keys(adj).forEach((v) => (dist[+v] = Infinity));
    dist[source] = 0;

    while (pq.size) {
      const u = [...pq].reduce((min, v) => (dist[v] < dist[min] ? v : min));
      pq.delete(u);

      (adj[u] || []).forEach(({ to, cost }) => {
        if (!pq.has(to)) return;
        const alt = dist[u] + cost;
        if (alt < dist[to]) {
          dist[to] = alt;
          prev[to] = u;
        }
      });
    }
    return { dist, prev };
  }
}
