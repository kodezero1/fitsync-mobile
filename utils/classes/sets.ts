export interface BaseSet {
  type?: '1' | 'W' | 'D' | 'F'; // Normal, Warmup, Drop, Failure
  completed?: boolean;
  notes?: string;
}

export interface WeightSetData extends BaseSet {
  reps: number;
  weight: number;
}

export interface TimeSetData extends BaseSet {
  duration: number; // in seconds
  ongoing?: boolean;
  startedAt?: string;
}

export interface DistanceSetData extends BaseSet {
  distance: number;
  unit: 'meters' | 'kilometers' | 'miles' | 'yards';
  duration?: number; // optional time taken
}

export class WeightSet implements WeightSetData {
  reps: number;
  weight: number;
  type?: '1' | 'W' | 'D' | 'F';
  completed?: boolean;
  notes?: string;

  constructor(data?: Partial<WeightSetData>) {
    this.reps = data?.reps ?? -1;
    this.weight = data?.weight ?? -1;
    this.type = data?.type ?? '1';
    this.completed = data?.completed ?? false;
    this.notes = data?.notes ?? '';
  }

  clone(): WeightSet {
    return new WeightSet({
      reps: this.reps,
      weight: this.weight,
      type: this.type,
      completed: false, // Don't copy completion status
      notes: this.notes,
    });
  }

  isEmpty(): boolean {
    return this.reps <= 0 && this.weight <= 0;
  }
}

export class TimeSet implements TimeSetData {
  duration: number;
  ongoing?: boolean;
  startedAt?: string;
  type?: '1' | 'W' | 'D' | 'F';
  completed?: boolean;
  notes?: string;

  constructor(data?: Partial<TimeSetData>) {
    this.duration = data?.duration ?? 0;
    this.ongoing = data?.ongoing ?? false;
    this.startedAt = data?.startedAt;
    this.type = data?.type ?? '1';
    this.completed = data?.completed ?? false;
    this.notes = data?.notes ?? '';
  }

  clone(): TimeSet {
    return new TimeSet({
      duration: this.duration,
      ongoing: false,
      startedAt: undefined,
      type: this.type,
      completed: false,
      notes: this.notes,
    });
  }

  isEmpty(): boolean {
    return this.duration <= 0;
  }

  start(): void {
    this.ongoing = true;
    this.startedAt = new Date().toISOString();
  }

  stop(): void {
    if (this.ongoing && this.startedAt) {
      const startTime = new Date(this.startedAt).getTime();
      const now = new Date().getTime();
      this.duration = Math.floor((now - startTime) / 1000);
      this.ongoing = false;
      this.completed = true;
    }
  }

  pause(): void {
    this.stop();
    this.completed = false;
  }
}

export class DistanceSet implements DistanceSetData {
  distance: number;
  unit: 'meters' | 'kilometers' | 'miles' | 'yards';
  duration?: number;
  type?: '1' | 'W' | 'D' | 'F';
  completed?: boolean;
  notes?: string;

  constructor(data?: Partial<DistanceSetData>) {
    this.distance = data?.distance ?? 0;
    this.unit = data?.unit ?? 'kilometers';
    this.duration = data?.duration;
    this.type = data?.type ?? '1';
    this.completed = data?.completed ?? false;
    this.notes = data?.notes ?? '';
  }

  clone(): DistanceSet {
    return new DistanceSet({
      distance: this.distance,
      unit: this.unit,
      duration: this.duration,
      type: this.type,
      completed: false,
      notes: this.notes,
    });
  }

  isEmpty(): boolean {
    return this.distance <= 0;
  }

  getPace(): number | null {
    if (!this.duration || this.distance <= 0) return null;
    
    // Convert distance to consistent unit (meters) for pace calculation
    let distanceInMeters = this.distance;
    switch (this.unit) {
      case 'kilometers':
        distanceInMeters *= 1000;
        break;
      case 'miles':
        distanceInMeters *= 1609.34;
        break;
      case 'yards':
        distanceInMeters *= 0.9144;
        break;
      // meters stays as is
    }
    
    // Return pace in seconds per meter
    return this.duration / distanceInMeters;
  }

  getSpeed(): number | null {
    if (!this.duration || this.distance <= 0) return null;
    
    // Return speed in distance units per hour
    const hoursElapsed = this.duration / 3600;
    return this.distance / hoursElapsed;
  }
}

// Type unions for convenience
export type Set = WeightSet | TimeSet | DistanceSet;
export type SetData = WeightSetData | TimeSetData | DistanceSetData;