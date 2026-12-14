static (int, int) Buggy(int[] a, int target)
{
    int left = 0, right = a.Length - 1;
    while (left <= right)
    {
        int sum = a[left] + a[right];
        if (sum == target) return (left, right);
        if (sum < target) left++;
        else right--;
    }
    return (-1, -1);
}
Console.WriteLine("Bug <=: " + Buggy(new[] { 1, 5, 8 }, 10));
for (int run = 0; run < 4; run++)
{
    var c = new Counter();
    var tasks = new[] { Task.Run(c.Work), Task.Run(c.Work) };
    Task.WaitAll(tasks);
    Console.WriteLine("поле класса, 2 потока: " + c.Value);
}
Console.WriteLine("ядер: " + Environment.ProcessorCount);
class Counter
{
    private int _counter;
    public int Value => _counter;
    public void Work()
    {
        for (int k = 0; k < 50_000_000; k++)
            _counter++;
    }
}
