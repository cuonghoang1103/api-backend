"""Milestone 6. Numbers instead of a feeling."""


def evaluate(jobs: list, run_one, times: int = 1) -> dict:
    """run_one(job) -> (database problems, report problems), like judge.mark.

    Returns a dict; shares are numbers from 0 to 1:
      database  share of runs without a database problem
      report    share of runs without a report problem
      always    share of jobs in which every run was good in both
      by_kind   {kind of job: share of runs without a database problem}
      failed    ids of jobs with at least one bad run, once each, in their order
    """
    raise NotImplementedError("milestone 6")
